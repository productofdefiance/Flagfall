#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 027 (F024-2): the delivery and the refresh start checks.yml themselves only when the workflow's own token is in
 * use. With the Editor's key (LAB_TOKEN) the pull request's own checks run is the only one.
 * Runs deliver.sh for real against a local git remote, with a stand-in `gh` that records what it was asked to do and
 * answers `gh api user` as the key (works) or the workflow token (refused). No network.
 * Run: node sims/lab/test_deliver.js */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const LAB = __dirname;
let fails = 0;
const ok = (cond, name) => { console.log(`${cond ? "PASS" : "FAIL"}  ${name}`); if (!cond) fails++; };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "deliver-"));
const bin = path.join(tmp, "bin");
fs.mkdirSync(bin);
// The stand-in gh: logs every call; `api user` succeeds only when STUB_KEY=1 (the key); `pr create` prints a URL.
fs.writeFileSync(path.join(bin, "gh"), `#!/usr/bin/env bash
echo "$*" >> "$GH_LOG"
case "$1 $2" in
  "api user") [ "$STUB_KEY" = 1 ] && exit 0 || { echo "Resource not accessible by integration" >&2; exit 1; } ;;
  "pr create") echo "https://example.invalid/pull/1" ;;
  "pr list") [ -n "$STUB_PRS" ] && echo "$STUB_PRS" ;;
esac
# Brief 047-3: the latest checks run on a head (refresh.sh asks with --jq, so the stand-in answers the conclusion).
case "$*" in *actions/workflows/checks.yml/runs*) echo "$STUB_CHECKS" ;; esac
exit 0
`, { mode: 0o755 });

const sh = (args, cwd, env) => execFileSync(args[0], args.slice(1), { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] }).toString();

function run(mode, key) {
  const dir = fs.mkdtempSync(path.join(tmp, `${mode}-${key}-`));
  const remote = path.join(dir, "remote.git");
  const work = path.join(dir, "work");
  sh(["git", "init", "-q", "--bare", remote], dir);
  sh(["git", "init", "-q", "-b", "main", work], dir);
  fs.mkdirSync(path.join(work, "studies"));
  fs.writeFileSync(path.join(work, "studies", "README.md"), "job orders\n");
  sh(["git", "add", "-A"], work);
  sh(["git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "start"], work);
  sh(["git", "remote", "add", "origin", remote], work);
  sh(["git", "push", "-q", "origin", "main", "main:build-branch"], work);
  fs.mkdirSync(path.join(work, "results"));
  fs.writeFileSync(path.join(work, "results", "new.txt"), "a result\n");
  const log = path.join(dir, "gh.log");
  fs.writeFileSync(log, "");
  const env = { PATH: `${bin}:${process.env.PATH}`, GH_LOG: log, STUB_KEY: key ? "1" : "0", GITHUB_RUN_ID: "7" };
  const args = mode === "main" ? ["bash", path.join(LAB, "deliver.sh"), "main", "Lab results"] : ["bash", path.join(LAB, "deliver.sh"), "branch", "Lab results", "build-branch"];
  const out = sh(args, work, env);
  return { calls: fs.readFileSync(log, "utf8").split("\n").filter(Boolean), out, remote };
}

for (const mode of ["main", "branch"]) {
  const withKey = run(mode, true);
  const noKey = run(mode, false);
  const started = (r) => r.calls.some((c) => /^workflow run checks\.yml/.test(c));
  ok(!started(withKey), `${mode}: with the key, the delivery starts no second checks run`);
  ok(/pull request's own checks run is the one that counts/.test(withKey.out), `${mode}: with the key, it says why`);
  ok(started(noKey), `${mode}: with the workflow token (no key, or an expired one), it still starts checks.yml as before`);
  const ref = mode === "main" ? /^workflow run checks\.yml --ref lab\/\d{8}-\d{6}-7$/ : /^workflow run checks\.yml --ref build-branch$/;
  ok(noKey.calls.some((c) => ref.test(c)), `${mode}: without the key, the checks start on the right branch`);
  if (mode === "main") {
    ok(withKey.calls.some((c) => /^pr create/.test(c)) && withKey.calls.some((c) => /^pr merge .* --auto/.test(c)), "main: the results pull request still opens with auto-merge on (key)");
    ok(noKey.calls.some((c) => /^pr merge .* --auto/.test(c)), "main: the results pull request still opens with auto-merge on (no key)");
  } else {
    const head = sh(["git", "--git-dir", withKey.remote, "log", "-1", "--format=%s", "build-branch"], tmp).trim();
    ok(head === "Lab results", "branch: the results commit still lands on the pull request's branch");
  }
}

// The refresh uses the same switch and never starts the checks any other way.
const refresh = fs.readFileSync(path.join(LAB, "refresh.sh"), "utf8");
ok(/lab_key\.sh/.test(refresh) && /start_checks_unless_key "\$branch"/.test(refresh), "refresh: restarts the checks through the same key switch");
ok(!/gh workflow run/.test(refresh) && !/gh workflow run/.test(fs.readFileSync(path.join(LAB, "deliver.sh"), "utf8")), "deliver and refresh: no direct 'gh workflow run' left");

// Brief 047-3 (F044-3-1): refresh.sh against a local remote. A lab/* delivery behind main with no conflict is left
// alone, unless its latest checks run failed: then main is merged in and pushed, the checks restarted (only with the
// workflow token) and auto-merge turned on again. A change outside results/ and studies/ is never pushed.
function refreshCase(name, o) {
  const dir = fs.mkdtempSync(path.join(tmp, `refresh-${name}-`));
  const remote = path.join(dir, "remote.git"), seed = path.join(dir, "seed"), work = path.join(dir, "work");
  const g = (cwd, ...a) => sh(["git", "-c", "user.name=t", "-c", "user.email=t@t", ...a], cwd);
  sh(["git", "init", "-q", "--bare", remote], dir);
  sh(["git", "init", "-q", "-b", "main", seed], dir);
  fs.mkdirSync(path.join(seed, "results")); fs.mkdirSync(path.join(seed, "board"));
  fs.writeFileSync(path.join(seed, "results", "INDEX.md"), "index\n");
  fs.writeFileSync(path.join(seed, "board", "game.js"), "v1\n");
  g(seed, "add", "-A"); g(seed, "commit", "-q", "-m", "start");
  g(seed, "remote", "add", "origin", remote); g(seed, "push", "-q", "origin", "main");
  // the delivery: one run folder (and, for the guard case, a change outside results/ and studies/)
  g(seed, "checkout", "-q", "-b", "lab/1");
  fs.mkdirSync(path.join(seed, "results", "run1")); fs.writeFileSync(path.join(seed, "results", "run1", "r.txt"), "a result\n");
  if (o.outside) fs.writeFileSync(path.join(seed, "board", "extra.js"), "not a result\n");
  g(seed, "add", "-A"); g(seed, "commit", "-q", "-m", "Lab results"); g(seed, "push", "-q", "origin", "lab/1");
  // main moves on (a fix to main's own tests), unless the delivery is up to date
  g(seed, "checkout", "-q", "main");
  if (!o.upToDate) { fs.writeFileSync(path.join(seed, "board", "game.js"), "v2 (the fix)\n"); g(seed, "commit", "-qam", "fix main's tests"); g(seed, "push", "-q", "origin", "main"); }
  else { g(seed, "merge", "-q", "--ff-only", "lab/1"); g(seed, "push", "-q", "origin", "main"); }
  sh(["git", "clone", "-q", remote, work], dir);
  const before = sh(["git", "--git-dir", remote, "rev-parse", "lab/1"], dir).trim();
  const log = path.join(dir, "gh.log"); fs.writeFileSync(log, "");
  const env = { PATH: `${bin}:${process.env.PATH}`, GH_LOG: log, STUB_KEY: o.key ? "1" : "0", STUB_PRS: "7 lab/1", STUB_CHECKS: o.checks, GITHUB_REPOSITORY: "o/r" };
  const out = sh(["bash", path.join(LAB, "refresh.sh")], work, env);
  const after = sh(["git", "--git-dir", remote, "rev-parse", "lab/1"], dir).trim();
  const hasMain = (() => { try { sh(["git", "--git-dir", remote, "merge-base", "--is-ancestor", "main", "lab/1"], dir); return true; } catch (e) { return false; } })();
  return { out, calls: fs.readFileSync(log, "utf8").split("\n").filter(Boolean), moved: after !== before, hasMain };
}
const restarted = (r) => r.calls.some((c) => c === "workflow run checks.yml --ref lab/1");
const automerge = (r) => r.calls.some((c) => /^pr merge 7 --auto/.test(c));
{
  const r = refreshCase("failed-token", { checks: "failure", key: false });
  ok(r.moved && r.hasMain, "refresh: behind main, no conflict, failed checks: main merged in and pushed");
  ok(restarted(r) && automerge(r), "refresh: ... checks restarted (workflow token) and auto-merge on again");
  ok(r.calls.some((c) => /actions\/workflows\/checks\.yml\/runs\?head_sha=[0-9a-f]{40}&per_page=1/.test(c)), "refresh: it reads the latest checks run on the delivery's head");
}
{
  const r = refreshCase("failed-key", { checks: "failure", key: true });
  ok(r.moved && r.hasMain && !restarted(r) && automerge(r), "refresh: ... with the lab's key, the push restarts the checks (no second run), auto-merge on");
}
{
  const r = refreshCase("timedout", { checks: "timed_out", key: false });
  ok(r.moved && restarted(r), "refresh: a timed-out checks run counts as failed");
}
for (const c of ["success", "", "unknown"]) {
  const r = refreshCase(`pass-${c || "running"}`, { checks: c, key: false });
  ok(!r.moved && !restarted(r) && !automerge(r) && /left as it is/.test(r.out), `refresh: behind main with ${c === "success" ? "passing" : c === "" ? "running (no conclusion yet)" : "unreadable"} checks: untouched`);
}
{
  const r = refreshCase("outside", { checks: "failure", key: false, outside: true });
  ok(!r.moved && !restarted(r) && !automerge(r) && /::warning::#7 would differ from main outside results\/ and studies\/; left for a person: board\/extra\.js/.test(r.out), "refresh: a change outside results/ and studies/: untouched, with a warning");
}
{
  const r = refreshCase("uptodate", { checks: "failure", key: false, upToDate: true });
  ok(!r.moved && !restarted(r) && !automerge(r) && /up to date with main/.test(r.out) && !r.calls.some((c) => /checks\.yml\/runs/.test(c)), "refresh: up to date with failed checks: untouched (no loop)");
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} check(s) FAILED` : "\nAll delivery checks passed.");
process.exit(fails ? 1 : 0);
