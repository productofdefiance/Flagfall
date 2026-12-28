#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for a lab run that waited in line (Brief 070-2, F070-1), no network. Run: node sims/lab/test_queue_now.js
   The plan job's own steps, "What is still left to play?" and "Plan", are run in bash on a made-up repository with a
   stand-in for GitHub: a run queued before an earlier one finished doesn't play the same job orders or read old results. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const QN = require("./queue_now.js"), RF = require("./release_files.js");
const yaml = require("../../tools/vendor/js-yaml.min.js");
const ROOT = path.join(__dirname, "..", "..");
let fails = 0, n = 0;
const ok = (c, m, extra) => { n++; console.log(`  ${c ? "ok" : "FAIL"}: ${m}${c || !extra ? "" : "  (" + extra + ")"}`); if (!c) fails++; };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "queue-now-")), bin = path.join(tmp, "bin"), bare = path.join(tmp, "o.git"), w = path.join(tmp, "w"), prs = path.join(tmp, "prs.json");
const env0 = Object.assign({}, process.env, { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com", GITHUB_REPOSITORY: "o/r", PATH: `${bin}:${process.env.PATH}` });
const git = (dir, ...a) => cp.execFileSync("git", a, { cwd: dir, encoding: "utf8", env: env0, stdio: ["ignore", "pipe", "pipe"] }).trim();
const write = (dir, f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const commit = (msg) => { git(w, "add", "-A"); git(w, "commit", "-q", "-m", msg); return git(w, "rev-parse", "HEAD"); };
write(bin, "gh", `#!/bin/sh\n[ -f ${prs} ] || exit 1\ncat ${prs}\n`); fs.chmodSync(path.join(bin, "gh"), 0o755);
cp.execFileSync("git", ["init", "-q", "--bare", "-b", "main", bare], { env: env0 }); cp.execFileSync("git", ["clone", "-q", bare, w], { env: env0, stdio: "ignore" });
git(w, "checkout", "-q", "-B", "main");
const A = "studies/queue/a.json", B = "studies/queue/b.json", C = "studies/queue/c.json";
write(w, "README.md", "1"); write(w, "studies/queue/README.md", "x"); const start = commit("start");
write(w, A, '{"id":"a"}'); write(w, B, '{"id":"b"}'); const queued = commit("two job orders"); git(w, "push", "-q", "origin", "main");
const open = (...nums) => fs.writeFileSync(prs, JSON.stringify([{ number: 1, headRefName: "claude/x" }].concat(nums.map((x) => ({ number: x, headRefName: `lab/${x}` })))));
/** A results pull request: moves the orders to studies/done/ and files a run, on top of main. */
const deliver = (num, orders) => { git(w, "checkout", "-q", "-B", "delivery", "main"); for (const f of orders) { fs.mkdirSync(path.join(w, "studies/done"), { recursive: true }); fs.renameSync(path.join(w, f), path.join(w, f.replace("queue", "done"))); } write(w, `results/v1/run-${num}/run.json`, "{}"); const s = commit(`results ${num}`); git(w, "push", "-q", "origin", `HEAD:refs/pull/${num}/head`); git(w, "checkout", "-q", "main"); return s; };
const squash = (sha) => { git(w, "merge", "-q", "--squash", sha); const s = commit("results merged"); git(w, "push", "-q", "origin", "main"); return s; };

const plan = yaml.load(fs.readFileSync(path.join(ROOT, ".github", "workflows", "lab.yml"), "utf8")).jobs.plan.steps;
const script = (name) => plan.find((s) => s.name === name).run;
/** A run that was queued at `sha` starts now: its checkout is that old commit, the worst case. */
const run = (o) => {
  const c = path.join(tmp, "run"), out = path.join(tmp, "out"); fs.rmSync(c, { recursive: true, force: true }); fs.writeFileSync(out, "");
  cp.execFileSync("git", ["clone", "-q", bare, c], { env: env0, stdio: "ignore" }); git(c, "checkout", "-q", "--detach", o.sha);
  const env = Object.assign({}, env0, { GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: path.join(tmp, "sum"), GITHUB_EVENT_NAME: o.event, GITHUB_REF_NAME: o.branch || "main", GITHUB_SHA: o.sha, BEFORE: o.before || "", NAMED: o.named || "" });
  const q = cp.spawnSync("bash", ["-e", "-c", script("What is still left to play?").replace("node sims/lab/queue_now.js", `node ${path.join(__dirname, "queue_now.js")}`)], { cwd: c, env, encoding: "utf8" });
  const got = Object.fromEntries(fs.readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
  // The planner's command line, as the Plan step builds it.
  write(c, "sims/lab/plan.js", 'console.log("ARGS " + JSON.stringify(process.argv.slice(2)));');
  const p = cp.spawnSync("bash", ["-e", "-c", script("Plan")], { cwd: c, env: Object.assign({}, env, { EV: o.event, BASE: "", ORDERS: got.orders || "", LEFT: got.left || "", RELEASE: "false", KEY: "", WHY: "", TGAME: "" }), encoding: "utf8" });
  const args = JSON.parse((/ARGS (.*)/.exec(p.stdout) || [, "[]"])[1]);
  return { code: q.status || p.status, orders: got.orders, left: got.left, head: git(c, "rev-parse", "HEAD"), plays: args.includes("--release-only") ? "" : args[args.indexOf("--orders") + 1], files: (f) => fs.existsSync(path.join(c, f)), log: q.stdout + q.stderr + p.stderr };
};
const night = { event: "workflow_dispatch", sha: queued };

open();
let r = run(night);
ok(r.code === 0 && r.plays === `${A} ${B}`, "nothing played meanwhile: the night plays both job orders", r.log);
const d1 = deliver(11, [A]); open(11);
r = run(night);
ok(r.plays === B && r.left === B, "an earlier run played one and its results pull request is still open: only the other is played", r.log);
const d2 = deliver(12, [A, B]); open(12);
r = run(night);
ok(r.code === 0 && r.orders === "" && r.plays === "", "both played, results still on their way: nothing to play, and the planner isn't let loose on the folder", r.log);
r = run({ event: "push", sha: queued, before: start });
ok(r.plays === "", "the push that added the job orders, started after another run played them: not again", r.log);
open(11);
r = run({ event: "push", sha: queued, before: start });
ok(r.plays === B, "...and only what is left when one was played", r.log);
r = run(Object.assign({ named: A }, night));
ok(r.plays === "", "a job order named by hand and played while the run waited: not again", r.log);
squash(d1); open();
r = run(night);
ok(r.plays === B && r.head === git(w, "rev-parse", "main") && r.files("results/v1/run-11/run.json"), "the results have merged: the run works from main as it is now, with those results in it (a release run is judged from them)", r.log);
r = run(Object.assign({ named: `${A} studies/done/a.json studies/queue/typo.json` }, night));
ok(r.plays === "studies/done/a.json studies/queue/typo.json", "named by hand: a played one is dropped, one asked for from studies/done/ is played, a typing mistake reaches the planner, which reports it", r.log);
write(w, C, '{"id":"c"}'); const later = commit("a third, after the night was queued"); git(w, "push", "-q", "origin", "main");
r = run(night);
ok(r.plays === `${B} ${C}`, "a job order that arrived while the night waited is played too", r.log);
r = run({ event: "push", sha: later, before: queued });
ok(r.plays === C, "a push plays only the job orders it adds", r.log);
write(w, "README.md", "2"); const docs = commit("no job order"); git(w, "push", "-q", "origin", "main");
r = run({ event: "push", sha: docs, before: later });
ok(r.plays === "" && r.left === `${B} ${C}`, "a push with no job order plays none (what is queued waits for the night)", r.log);
fs.rmSync(prs);
r = run(night);
ok(r.code === 0 && r.plays === `${B} ${C}` && /going by main alone/.test(r.log), "GitHub can't list the pull requests: main alone decides, as before", r.log);

// Read first, merged a moment later: a fetched pull request is remembered, so it is never missed in between.
{
  const c = path.join(tmp, "run"), was = process.env.PATH, rep = process.env.GITHUB_REPOSITORY; process.env.PATH = env0.PATH; process.env.GITHUB_REPOSITORY = "o/r";
  open(12); const first = RF.fetchPending(c); open(); const second = RF.fetchPending(c);
  process.env.PATH = was; if (rep === undefined) delete process.env.GITHUB_REPOSITORY; else process.env.GITHUB_REPOSITORY = rep;
  ok(first.join() === "refs/labpending/12" && second.join() === first.join() && QN.taken((a) => git(c, ...a), second, "origin/main").includes(B), "a results pull request that merges between the two reads still counts");
}
fs.rmSync(tmp, { recursive: true, force: true });

console.log(fails ? `\n${fails} of ${n} checks failed` : `\n${n} checks, 0 failures`);
process.exit(fails ? 1 : 0);
