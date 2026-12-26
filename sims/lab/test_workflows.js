#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 027: the workflow conditions it changed, tried on sample events with no network.
 * Each `if:` is read from the workflow file and evaluated by a small stand-in for GitHub's expression language
 * (enough for ==, !=, &&, ||, !, startsWith, contains, cancelled() and labels.*.name), so the test checks the real text.
 * Run: node sims/lab/test_workflows.js */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const wf = (name) => fs.readFileSync(path.join(ROOT, ".github", "workflows", name), "utf8");
let fails = 0;
const ok = (cond, name) => { console.log(`${cond ? "PASS" : "FAIL"}  ${name}`); if (!cond) fails++; };

// The `if:` of one job (indent 2 under jobs:, its own `if:` at indent 4).
function jobIf(text, job) {
  const lines = text.split("\n");
  let i = lines.indexOf(`  ${job}:`);
  if (i < 0) throw new Error(`no job ${job}`);
  for (i++; i < lines.length && !/^  \S/.test(lines[i]); i++) {
    const m = lines[i].match(/^    if: (.*)$/);
    if (m) return m[1].replace(/^\$\{\{\s*|\s*\}\}$/g, "");
  }
  return "true";
}

// GitHub expression → JavaScript, evaluated against a context.
function evaluate(expr, ctx) {
  const get = (p) => {
    let v = ctx, spread = false;
    for (const k of p.split(".")) {
      if (k === "*") { v = Array.isArray(v) ? v : []; spread = true; continue; }
      if (spread) v = v.map((x) => (x == null ? undefined : x[k]));
      else v = v == null ? undefined : v[k];
    }
    return v == null ? "" : v;
  };
  const startsWith = (a, b) => String(a).toLowerCase().startsWith(String(b).toLowerCase());
  const contains = (a, b) => (Array.isArray(a) ? a.includes(b) : String(a).toLowerCase().includes(String(b).toLowerCase()));
  const js = expr.replace(/'[^']*'|[A-Za-z_][\w-]*(?:\.(?:\*|[\w-]+))+/g, (t) => (t[0] === "'" ? JSON.stringify(t.slice(1, -1)) : `get(${JSON.stringify(t)})`))
    .replace(/==/g, "===").replace(/!===/g, "!==");
  const cancelled = () => !!ctx.cancelled;   // Brief 047-2
  return Boolean(new Function("get", "startsWith", "contains", "cancelled", `return (${js});`)(get, startsWith, contains, cancelled));
}

const pr = (head, labels = []) => ({ github: { event_name: "pull_request", repository: "o/r", event: { pull_request: { head: { ref: head, repo: { full_name: "o/r" } }, labels: labels.map((name) => ({ name })) } } } });
const ev = (event_name, extra = {}) => ({ github: { event_name, event: extra } });
const results = pr("lab/20261122-030000-123");
const build = pr("claude/trusting-davinci-lufnu6");

// 3. play-links: no play link for a results-only pull request; build pull requests and main unchanged.
const play = jobIf(wf("play-links.yml"), "publish");
ok(!evaluate(play, results), "play-links: skipped on a results pull request (lab/**)");
ok(evaluate(play, build), "play-links: still runs on a build pull request");
ok(evaluate(play, ev("push")), "play-links: still runs on a push to main");
const playText = wf("play-links.yml");
ok(!/^concurrency:/m.test(playText) && /^    concurrency:\n      group: \$\{\{ github\.event_name == 'push' && 'play-links-main' \|\| format\('play-links-pr-\{0\}', github\.event\.pull_request\.number\) \}\}\n      cancel-in-progress: false/m.test(playText),
  "play-links: the queue is on the job, and main's publishes have one of their own, so no preview can push a waiting one out (Brief 070)");
ok(/push:\n    branches: \[main\]\n    paths: \["board\/\*\*", "releases\/\*\*", "changelog\/\*\*"\]/.test(playText), "play-links: main republishes only when a push changes board/, releases/ or changelog/ (a merged results pull request doesn't; Brief 031: a new version does)");

// 3. night-checks: never on a results pull request, even labelled; labelled build pull requests and nights unchanged.
const night = jobIf(wf("night-checks.yml"), "parts");   // Brief 061: the gate moved to the parts job; the parts follow it
ok(!evaluate(night, results), "night-checks: skipped on a results pull request");
ok(!evaluate(night, pr("lab/x", ["full checks"])), "night-checks: skipped on a results pull request even with the label");
ok(evaluate(night, pr("claude/x", ["full checks"])), "night-checks: still runs on a build pull request with the label");
ok(!evaluate(night, build), "night-checks: still skipped on a build pull request without the label");
ok(evaluate(night, ev("schedule")) && evaluate(night, ev("workflow_dispatch")), "night-checks: still runs at night and by hand");
// Brief 047-2: once a night. The full checks follow the `once` job's answer; only scheduled starts ask.
const once = jobIf(wf("night-checks.yml"), "once");
ok(evaluate(once, ev("schedule")) && !evaluate(once, ev("workflow_dispatch")) && !evaluate(once, pr("claude/x", ["full checks"])), "night-checks: only a scheduled start asks whether tonight's already ran");
ok(evaluate(night, Object.assign(ev("schedule"), { needs: { once: { outputs: { go: "true" } } } })), "night-checks: the first scheduled start tonight runs the full checks");
ok(!evaluate(night, Object.assign(ev("schedule"), { needs: { once: { outputs: { go: "false" } } } })), "night-checks: a later scheduled start that night doesn't");
ok(evaluate(night, Object.assign(ev("workflow_dispatch"), { needs: { once: { outputs: {} } } })), "night-checks: a hand start runs (the question is skipped)");
ok(!evaluate(night, Object.assign(ev("schedule"), { cancelled: true, needs: { once: { outputs: { go: "false" } } } })), "night-checks: nothing runs once the start has cancelled itself");
const fullIf = jobIf(wf("night-checks.yml"), "full"), fileIf = jobIf(wf("night-checks.yml"), "file");
ok(evaluate(fullIf, { needs: { parts: { result: "success" } } }) && !evaluate(fullIf, { needs: { parts: { result: "skipped" } } }) && !evaluate(fullIf, { cancelled: true, needs: { parts: { result: "success" } } }),
  "night-checks (Brief 061): the parts run when the parts job did, never once the run is cancelled");
ok(evaluate(fileIf, Object.assign(ev("schedule"), { needs: { parts: { result: "success" } } })) && !evaluate(fileIf, Object.assign(pr("claude/x", ["full checks"]), { needs: { parts: { result: "success" } } })) &&
  !evaluate(fileIf, Object.assign(ev("schedule"), { cancelled: true, needs: { parts: { result: "success" } } })), "night-checks (Brief 061): the night is filed at night and by hand, not on a pull request or a stood-down start");

// 3. lab: no run on a results pull request; build pull requests, the nightly chain, hand starts and pushes unchanged.
// Brief 036: the condition moved to the `gate` job; the plan (and every job after it) needs the gate's go.
const lab = jobIf(wf("lab.yml"), "gate");
ok(jobIf(wf("lab.yml"), "plan") === "needs.gate.outputs.go == 'true'", "lab: the plan waits on the gate (Brief 036)");
ok(!evaluate(lab, results), "lab: skipped on a results pull request");
ok(evaluate(lab, build), "lab: still plans on a build pull request");
// Brief 070 (F047-3-1): the night checks start the lab themselves, at their end; the lab no longer listens for them.
{
  const nt = wf("night-checks.yml"), lt = wf("lab.yml"), start = jobIf(nt, "lab");
  const on = lt.slice(lt.indexOf("\non:"), lt.indexOf("\npermissions:"));
  const at = (event, go, extra) => Object.assign({ github: { event_name: event, ref: "refs/heads/main" }, needs: { once: { outputs: { go } }, full: { result: "success" }, file: { result: "success" } } }, extra || {});
  ok(!/workflow_run/.test(on), "lab: no start when the night checks end, so a night can't start two lab runs");
  ok(evaluate(start, at("schedule", "true")) && evaluate(start, at("workflow_dispatch", "")), "night-checks: the first scheduled start, the board's start and a hand start each start the lab");
  ok(evaluate(start, at("schedule", "true", { needs: { once: { outputs: { go: "true" } }, full: { result: "failure" }, file: { result: "failure" } } })), "night-checks: a night that failed starts it too");
  ok(!evaluate(start, at("schedule", "false")) && !evaluate(start, at("schedule", "true", { cancelled: true })), "night-checks: a backup that stood down, or a stopped night, starts no lab run");
  const off = at("workflow_dispatch", ""); off.github.ref = "refs/heads/claude/x";
  ok(!evaluate(start, off) && !evaluate(start, at("pull_request", "")), "night-checks: a run on another branch or a pull request starts no lab run");
  ok(/\n  lab:\n    name: start the lab\n    needs: \[once, parts, full, file\]\n/.test(nt) && (nt.match(/gh workflow run/g) || []).length === 1 && /gh workflow run lab\.yml --repo "\$GITHUB_REPOSITORY" --ref main -f night=true/.test(nt),
    "night-checks: it is the last job, and starts lab.yml on main as the night's run");
  ok(/\n      night:\n[^\n]*\n        type: boolean/.test(on) && /ref: \$\{\{ github\.event\.pull_request\.head\.ref \|\| github\.ref_name \}\}/.test(lt) && (lt.match(/--night "\$\{NIGHT:-false\}"/g) || []).length === 2 && (lt.match(/          NIGHT: \$\{\{ github\.event\.inputs\.night \}\}/g) || []).length === 4,
    "lab: a run on main plays main as it is when it starts; both share steps, the results and a restart know when it is the night's");
}
// Brief 070: a merge's release run waits for its version to go live; nothing about the wait can stop the run.
{
  const lt = wf("lab.yml"), at = lt.indexOf("- name: Wait until this version is on the live site"), step = lt.slice(at, lt.indexOf("\n  plan:", at));
  ok(at > lt.indexOf("\n  gate:") && at < lt.indexOf("\n  plan:") && /if: github\.event_name == 'push'\n/.test(step) && /continue-on-error: true/.test(step) && /--wait-live [^\n]*--max-minutes 20/.test(step),
    "lab: only a push to main waits, on the gate's one machine, before anything is planned or played, 20 minutes at most");
}
ok(evaluate(lab, ev("workflow_dispatch")) && evaluate(lab, ev("push")), "lab: still runs by hand and on a push to main");

// 3. checks and the status board still run on a results pull request.
ok(/^  pull_request:\s*$/m.test(wf("checks.yml")) && jobIf(wf("checks.yml"), "checks") === "always()", "checks: still runs on every pull request, results ones included (required)");
const sb = jobIf(wf("status-board.yml"), "build");
ok(evaluate(sb, results) && evaluate(sb, build), "status board: still runs on results and build pull requests");

// 4. status board: no workflow_run start; hourly, pull requests, pushes and by hand stay.
const sbText = wf("status-board.yml");
const on = sbText.slice(sbText.indexOf("\non:"), sbText.indexOf("\npermissions:"));
ok(!/workflow_run/.test(on), "status board: no longer starts when checks / night-checks / lab finish");
ok(/schedule:\n\s+- cron: "41 \* \* \* \*"/.test(on) && /pull_request:/.test(on) && /push:/.test(on) && /workflow_dispatch:/.test(on), "status board: hourly, pull request, push and by-hand starts stay");

// Brief 047-3 (F047-2-1): the board starts tonight's night checks. actions goes from read to write; nothing else grows.
{
  const perms = sbText.slice(sbText.indexOf("\npermissions:") + 1, sbText.indexOf("\njobs:")).split("\n").slice(1)
    .map((l) => l.replace(/#.*/, "").trim()).filter(Boolean).sort();
  ok(JSON.stringify(perms) === JSON.stringify(["actions: write", "checks: read", "contents: write", "issues: write", "pull-requests: read"]),
    "status board (Brief 047-3): actions: write, and no other permission grew", perms.join(", "));
  const at = sbText.indexOf("- name: Start tonight's night checks"), at2 = sbText.indexOf("- name: Night start\n");
  const decideStep = sbText.slice(at, at2), startStep = sbText.slice(at2, sbText.indexOf("- name:", at2 + 10));
  ok(at > sbText.indexOf("- name: Build the board") && at < sbText.indexOf("- name: Commit to the status branch") && /id: night\n/.test(decideStep) && /run: node sims\/lab\/night_start\.js\n/.test(decideStep),
    "status board (Brief 047-3): after the board is built, a step asks night_start.js");
  const runs = startStep.match(/run: (.*)/g) || [];
  ok(/if: steps\.night\.outputs\.start == 'true'\n/.test(startStep) && runs.length === 1 && runs[0] === 'run: gh workflow run night-checks.yml --ref main --repo "$GITHUB_REPOSITORY"',
    "status board (Brief 047-3): only when it says start, the step's command is exactly the dispatch of night-checks.yml on main", runs.join(" | "));
  ok((sbText.match(/gh workflow run/g) || []).length === 1, "status board (Brief 047-3): it starts no other workflow");
  ok(/continue-on-error: true/.test(decideStep) && /continue-on-error: true/.test(startStep), "status board (Brief 047-3): a failed night start never stops the board");
}

// Release checks (Brief 031, amendment 9): one machine per test group from the generated list, plus the hashes.
const labText = wf("lab.yml");
const mat = labText.slice(labText.indexOf("  release-checks:"), labText.indexOf("    steps:", labText.indexOf("  release-checks:")));
const jobs = [...mat.matchAll(/- \{ name: "([^"]+)", cmd: "([^"]+)"[^}\n]*\}/g)].map((m) => m[2]);
const RT = require(path.join(ROOT, "tools", "run-tests.js"));
const hashRows = jobs.filter((j) => j === "hashes").length;
ok(JSON.stringify(jobs) === JSON.stringify(RT.JOBS.concat(new Array(hashRows).fill("hashes"))) && hashRows >= 2, `release checks: one job per test group, then the hash parts (${jobs.join(", ")})`);
ok(/run-tests\.js --level release --job "\$CMD"/.test(labText) && !fs.existsSync(path.join(__dirname, "release_quick.txt")) && !fs.existsSync(path.join(__dirname, "release_tests.js")), "release checks: run from the generated list; no hand-kept list left");
ok(/regress_engine\.js "\$B" 3 all --part "\$PART"/.test(labText) && /B=\/tmp\/base\/board/.test(labText), "release checks: the regression hashes cover every preset, the newest included, each row one part of one board (Brief 062)");
{ // Brief 062: every hash part writes its own name=outcome line and its file; the merge job joins them into hashes.txt.
  const RF = require(path.join(__dirname, "release_files.js"));
  const rows = RF.matrixChecks(labText), parts = rows.filter((r) => r.cmd === "hashes");
  ok(RF.hashRowProblems(rows).length === 0 && parts.every((r) => r.name === `regression hashes part ${r.part} (${r.board} board)`), `release checks (062): ${parts.length} hash rows, both boards, every part once, each named for its part`);
  ok(/echo "\$NAME=\$r" > "out\/check-hashes-\$f\.txt"/.test(labText) && /> "out\/hashes-\$f\.txt"/.test(labText), "release checks (062): each part writes its own check line and its own hash file");
  const gather = labText.slice(labText.indexOf("- name: Gather the release checks"), labText.indexOf("- name: Was the run cancelled?"));
  ok(/node "\$J" --release release > release\/hashes\.txt/.test(gather) && gather.indexOf("--release release") > gather.indexOf("--complete"), "merge (062): the parts are joined into release/hashes.txt, as the unsplit job wrote it, after the checks are completed");
  ok(/grep -q -- '--part' board\/tests\/regress_engine\.js \|\| git show origin\/main:board\/tests\/regress_engine\.js/.test(labText), "release checks (062): a commit from before 062 is hashed with main's script (it has --part)");
}
ok(/matrix\.check\.cmd == 'board'[\s\S]{0,200}playwright/.test(labText), "release checks: the board group gets a headless browser");
ok(RT.missing().length === 0, `every test file declares how it runs, or is in the commented skip list (missing: ${RT.missing().join(", ") || "none"})`);
const names = ["test_rules.js", "test_v1.js", "test_v3.js", "test_v31.js", "test_v33.js", "test_v34.js", "test_reasons.js", "test_kitd.js (30)", "test_brain5.js (30)", "test_watch.js",
  "test_rng.js", "test_replay.js", "test_v32.js (400)", "test_invariants.js (100)", "test_phone.js", "test_rematch.js", "test_page.js", "self_test.js", "invariants-check.js (30)", "board_check.js (10)"];
const rel = RT.select("release").map((t) => t.name);
ok(names.every((n) => rel.includes(n)), `the release run covers the old 16 checks and the ones it missed (${names.filter((n) => !rel.includes(n)).join(", ") || "all there"})`);
const nightList = RT.select("night").map((t) => t.name);
ok(["test_brain5.js (30)", "test_brain9.js (30)", "test_v32.js (400)", "test_invariants.js (100)", "test_kitd.js (30)"].every((n) => nightList.includes(n)), "night checks: the brain tests come from the list (a new brain's test is picked up the day it is added)");
const nightText = wf("night-checks.yml");
ok(/run-tests\.js --level night/.test(nightText) && !/test_brain6\.js/.test(nightText), "night checks: no hand list of tests");

// Brief 031: the release decision and the stamp.
const labOn = labText.slice(labText.indexOf("\non:"), labText.indexOf("\npermissions:"));
ok(/paths: \["studies\/queue\/\*\*", "board\/\*\*", "sims\/lab\/\*\*"\]/.test(labOn) && /paths: \["board\/\*\*", "releases\/\*\*", "studies\/queue\/\*\*"\]/.test(labOn), "lab: planned on pull requests touching board/ or the lab, and on main when a version is added");
ok(/release_files\.js --plan --pr "\$PR"/.test(labText) && /release_files\.js --plan;/.test(labText), "lab: the release is decided by the game key (pull request: against its merge-base; main: the backlog)");
ok((labText.match(/stamp-version\.js --set "\$\{\{ needs\.plan\.outputs\.game \}\}"/g) || []).length >= 4, "lab: every job after the plan uses the plan's stamp (one stamp per version played)");
ok(/release_files\.js --comment-lines --key "\$KEY"/.test(labText) && /FAILED/.test(labText), "lab: a finished release run on a pull request posts its game key and checks verdict (Brief 031-2)");
ok(/needs\.plan\.outputs\.more == 'true' \|\| needs\.plan\.outputs\.deferred == 'true'[\s\S]{0,200}gh workflow run lab\.yml/.test(labText), "lab: if more versions miss a release run, or job orders were set aside, the lab starts itself again");
ok(/if \[ -n "\$LEFT" \] \|\| \[ -n "\$ORDERS" \]; then echo "deferred=true"/.test(labText) && /LEFT: \$\{\{ steps\.queue\.outputs\.left \}\}/.test(labText), "lab (review F4): job orders set aside to play an older version mark the run as deferred (what is left of main's queue)");
{ // Brief 070-2 (F070-1): runs on main wait in line; pull request runs keep a group each.
  const c = require(path.join(ROOT, "tools", "vendor", "js-yaml.min.js")).load(labText).concurrency;
  ok(c.queue === "max" && c["cancel-in-progress"] === false, "lab: runs on main wait in line (queue: max), and none is cancelled while it plays");
  ok(c.group === "${{ github.event_name == 'pull_request' && format('lab-pr-{0}-{1}', github.event.pull_request.number, github.run_id) || 'lab-main' }}", "lab: one queue for main, and a group of its own for each pull request run, as before");
  const at = labText.indexOf("- name: What is still left to play?");
  ok(at > labText.indexOf("\n  plan:") && at < labText.indexOf("- name: Release decision") && /ORDERS: \$\{\{ steps\.queue\.outputs\.orders \}\}/.test(labText), "lab: a run on main asks what is left before it decides on a release run or plans");
}
ok(/matrix\.job == 'rules'\n        run: node tools\/run-tests\.js --check/.test(wf("checks.yml")), "checks (review F2): the test list is checked once per run");
ok(/same:\n    name: same games as a filed release/.test(labText), "lab: versions with the same games get a same-games line");
for (const [file, min] of [["lab.yml", 2], ["play-links.yml", 1], ["night-checks.yml", 1], ["checks.yml", 1]]) {
  const t = wf(file), stamps = (t.match(/tools\/stamp-version\.js/g) || []).length;
  ok(stamps >= min && /filter: blob:none/.test(t), `${file}: stamps the version after a blobless checkout (${stamps} stamp steps)`);
}
ok(/needs\.build\.outputs\.publish == 'true'/.test(jobIf(sbText, "publish")) && /publish: \$\{\{ steps\.board\.outputs\.changed == 'true' \|\| steps\.page\.outputs\.behind == 'true' \}\}/.test(sbText),
  "status board (Brief 070): the page is published when the board changed, or when the published page is behind");
// Brief 048: version tags, written by main's publish only, after the publish, never forced; a clash turns the step red.
{
  const t = wf("play-links.yml"), at = t.indexOf("- name: Version tags (Brief 048)"), step = t.slice(at, t.indexOf("- name:", at + 10));
  ok(at > t.indexOf("- name: Publish") && /if: github\.event_name == 'push' && steps\.tip\.outputs\.skip != 'true'/.test(step) && /node tools\/tag-versions\.js/.test(step) && /set -o pipefail/.test(step) && !/--force|-f\b|--delete/.test(step),
    "play-links: main's publish tags new versions after publishing (push only, not when overtaken), never forces or deletes, and a clash fails the step");
}
ok(/git reset -q -- results\/INDEX\.md results\/index\.csv/.test(fs.readFileSync(path.join(__dirname, "deliver.sh"), "utf8")), "deliver: a build's branch never gets the results index");

// checks.yml: the generated list, docs-only skips, the version check, the alarm.
const chk = wf("checks.yml");
ok(jobIf(chk, "tests") === "needs.changes.outputs.docs_only != 'true'", "checks: tests is skipped on a docs-only pull request");
{ // Brief 062: compare waits for the hash parts; it runs unless docs-only, the changes job failed, or the run was cancelled.
  const c = jobIf(chk, "compare"), h = jobIf(chk, "hashes");
  const ctx = (docs, screen, extra) => Object.assign({ needs: { changes: { result: "success", outputs: { docs_only: docs, screen_only: screen } } } }, extra || {});
  ok(!evaluate(c, ctx("true", "false")) && evaluate(c, ctx("false", "false")) && evaluate(c, ctx("false", "true")) && !evaluate(c, ctx("false", "false", { cancelled: true })),
    "checks: compare is skipped on a docs-only pull request or after a cancel, and runs after the parts (or a screen-only build's skipped parts)");
  ok(!evaluate(h, ctx("true", "false")) && !evaluate(h, ctx("false", "true")) && evaluate(h, ctx("false", "false")), "checks (062): the hash parts are skipped on a docs-only or screen-only pull request");
}
ok(/job: \[rules, slow, brains, invariants, board\]/.test(chk) && /run-tests\.js --level quick --job \$\{\{ matrix\.job \}\}/.test(chk) && !/test_v32\.js/.test(chk) && !/\bR: "/.test(chk), "checks: tests come from the generated list; no step or R: entry per test");
ok(/needs: \[changes, tests, compare\]/.test(chk) && /Docs only: nothing to check\./.test(chk), "checks: the required job still runs and passes on a docs-only pull request");
ok(/tools\/check-release\.js/.test(chk) && !fs.existsSync(path.join(ROOT, ".github", "check-build-number.sh")), "checks: the version check replaced check-build-number.sh");
// Brief 057 (F052-2): a screen-only build takes the fast checks (game key unchanged, game files load only game files) and
// no replay run; a build that changes a game file still replays 3 games, report only, as before.
{
  const cmp = chk.slice(chk.indexOf("\n  compare:"), chk.indexOf("\n  checks:"));
  const step = (name) => { const at = cmp.indexOf(`- name: ${name}`); return at < 0 ? "" : cmp.slice(at, cmp.indexOf("- name:", at + 10)); };
  const fast = step("Screen-only fast checks"), rep = step("Join the replay hashes");
  ok(/if: needs\.changes\.outputs\.screen_only == 'true'/.test(fast) && /release_files\.js --keyed-same --base/.test(fast) && /test_game_files\.js --board board/.test(fast) && /shell: bash/.test(fast) && !/continue-on-error/.test(fast),
    "checks: a screen-only build must pass the fast checks (keyed files identical, game files load only game files)");
  // Brief 062: the hashes run in parts (job `hashes`), 3 games, report only; compare joins them, and fails, naming the
  // part, when one is missing or cut short.
  const hj = chk.slice(chk.indexOf("\n  hashes:"), chk.indexOf("\n  compare:"));
  const partList = (/part: \[([^\]]*)\]/.exec(hj) || [, ""])[1].split(",").map((x) => x.trim().replace(/"/g, "")).filter(Boolean);
  const n = partList.length;
  ok(n >= 2 && partList.every((p, i) => p === `${i + 1}/${n}`) && /board: \[earlier, this\]/.test(hj), `checks (062): both boards in ${n} parts, every K/N listed once (${partList.join(", ")})`);
  ok(/regress_engine\.js "\$B" 3 --part "\$PART" > "parts\/\$f\.txt"/.test(hj) && /B=base-commit\/board/.test(hj) && !/regress_engine\.js[^\n]* all/.test(hj) && /timeout-minutes: 75/.test(hj) && /fail-fast: false/.test(hj),
    "checks (062): each part replays 3 games of its share on its board, never every brain, within the 75-minute limit");
  ok(/needs: \[changes, hashes\]/.test(cmp) && /if: needs\.changes\.outputs\.screen_only != 'true'/.test(rep) && !/continue-on-error/.test(rep) &&
    /join_hashes\.js parts\/earlier-\*\.txt > regress-base\.txt/.test(rep) && /join_hashes\.js parts\/this-\*\.txt > regress-head\.txt/.test(rep) && /\[ "\$PARTS" = success \] \|\| \{ ok=false/.test(rep),
    "checks (062): compare joins both boards' parts; a part missing, cut short or failed fails the check");
  const chg = chk.slice(chk.indexOf("\n  changes:"), chk.indexOf("\n  tests:"));
  ok(/\n      base: \$\{\{ steps\.base\.outputs\.sha \}\}\n/.test(chg) && /- name: Find the commit to compare against\n        id: base\n/.test(chg) && /sha="\$\{PR_BASE:-\$PUSH_BEFORE\}"/.test(chg),
    "checks (062): the changes job works out the earlier commit and hands it on (an empty one would skip the earlier board unseen)");
  ok(/FAILED: the hashes are incomplete/.test(cmp) && /cat join-errors\.txt/.test(cmp), "checks (062): the summary names the part that did not finish");
  ok(!/regress_engine\.js/.test(cmp) && /timeout-minutes: 75/.test(cmp), "checks: compare itself replays nothing (the parts do) and keeps its 75-minute limit");
}
ok(/alarm:[\s\S]*Main broken/.test(chk) && /issues: write/.test(chk), "checks: a failing run on main opens the Main broken issue (and closes it when main passes)");

// waits-on: one script, every open pull request, on pull request events, every push to main and hourly.
const wo = wf("waits-on.yml");
ok(/push:\n    branches: \[main\]/.test(wo) && /schedule:/.test(wo) && /tools\/waits-on\.js --all/.test(wo) && /statuses: write/.test(wo), "waits-on: one script sets it on every open pull request, on events, pushes to main and hourly");
ok(/types: \[opened, synchronize, reopened, edited, ready_for_review\]/.test(wo), "waits-on: set on each push to a pull request and when its title changes");

console.log(fails ? `\n${fails} check(s) FAILED` : "\nAll workflow checks passed.");
process.exit(fails ? 1 : 0);
