#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 031-2: a failed release run never counts as done. On a pull request, a key counts only when the lab comment
 * that carries it says its checks passed; on main, only a filed run whose checks passed counts (in the backlog, the
 * filed runs and the open results pull requests). Tried on scratch git histories, no network.
 * Brief 038: a run passes only when every expected release check reported success; a check with no line (cancelled,
 * timed out) is failed and named, and the planner believes a passed comment only if it was judged that way.
 * Run: node sims/lab/test_release_checks.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const RF = require("./release_files.js");
let fails = 0;
const ok = (c, m, extra) => { console.log(`${c ? "PASS" : "FAIL"}  ${m}`); if (!c) { fails++; if (extra) console.log("      " + extra); } };

// ---------- the comment's machine-readable lines ----------
const K = "0123456789abcdef";
const pass = RF.commentLines(K, RF.checksVerdict("rules=success\nboard=success\n"));
const fail = RF.commentLines(K, RF.checksVerdict("rules=success\ntest_rematch.js=failure\n"));
ok(pass === `<!-- release-key: ${K} -->\n<!-- release-checks: passed -->`, "the release comment carries release-checks: passed when every check passed", pass);
ok(fail === `<!-- release-key: ${K} -->\n<!-- release-checks: failed (test_rematch.js) -->`, "and release-checks: failed (names) when one failed", fail);
ok(/release-checks: failed \(no check ran\)/.test(RF.commentLines(K, RF.checksVerdict(""))), "no check at all is a failure, not a pass");
ok(/release-checks: failed \(some machines failed while playing\)/.test(RF.commentLines(K, RF.checksVerdict("rules=success\n"), "some machines failed while playing")), "machines that failed while playing make it a failure");
ok(RF.checksVerdict("check,outcome\nrules,success\n\"a, b\",success\n").passed && !RF.checksVerdict("check,outcome\n").passed, "a filed checks.csv reads the same way (header only is not a pass)");
// The lab's own command prints the lines (lab.yml posts them).
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "ffrc-"));
fs.writeFileSync(path.join(scratch, "checks.txt"), "rules=success\ntest_rematch.js=failure\n");
const cli = cp.execFileSync("node", [path.join(__dirname, "release_files.js"), "--comment-lines", "--key", K, "--checks", path.join(scratch, "checks.txt")], { encoding: "utf8" }).trim();
ok(cli === fail, "release_files.js --comment-lines prints the same lines", cli);
const wf = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "lab.yml"), "utf8");
ok(/release_files\.js --comment-lines --key "\$KEY" --checks release\/checks\.txt/.test(wf) && !/if \[ "\$FAILED" != "true" \]; then echo; echo "<!-- release-key/.test(wf), "lab.yml posts both lines on every release comment, passed or failed");
ok(/name: Fail if the release checks failed[\s\S]*release-checks: passed/.test(wf), "lab.yml turns a pull request's lab run red when its release checks failed");
ok(/release_files\.js --expected --at "\$SHA" \$M > release\/expected\.txt/.test(wf) && /M="--matrix-at \$GITHUB_SHA"/.test(wf) && /release_files\.js --complete --checks release\/checks\.txt --expected release\/expected\.txt/.test(wf), "038, 062: lab.yml works out the expected checks (tests at the commit played, matrix rows from the workflow that ran) and records each missing one before anything reads the checks");
ok(/--comment-lines --key "\$KEY" --checks release\/checks\.txt --expected release\/expected\.txt/.test(wf) && /--comment-lines --key x --checks release\/checks\.txt --expected release\/expected\.txt/.test(wf), "038: the comment and the red run both judge against the expected list");
ok(/name: Fail if the release checks failed\n\s+if: needs\.plan\.outputs\.release == 'true' && steps/.test(wf), "038: a release run on main goes red too when its checks failed");

// ---------- reading the comments ----------
const body = (k, line) => `**Release run for this version.**\n\n**Checks:** ...\n\n<!-- release-key: ${k} -->${line ? `\n<!-- release-checks: ${line} -->` : ""}`;
const runs = RF.postedRuns([body(K, "failed (test_rematch.js)"), "a person's comment mentioning release-key: " + K, body("fedcba9876543210", "passed"), body("1111111111111111", null)]);
ok(JSON.stringify(runs) === JSON.stringify([{ key: K, passed: false, verified: false }, { key: "fedcba9876543210", passed: true, verified: false }, { key: "1111111111111111", passed: false, verified: false }]),
  "comments read one by one: a failed run, a passed run, and an old comment with no checks line (not a pass)", JSON.stringify(runs));

// ---------- Brief 038: the expected list ----------
const SIX = ["rules", "slow", "brains", "invariants", "board", "regression hashes"];
const lines = (names, outcome) => names.map((n) => `${n}=${outcome || "success"}`).join("\n") + "\n";
{
  const v = RF.checksVerdict(lines(SIX), SIX);
  ok(v.passed && !v.failed.length && !v.extra.length, "038: all six lines present, all success: passed");
  const v5 = RF.checksVerdict(lines(SIX.slice(0, 5)), SIX);
  ok(!v5.passed && JSON.stringify(v5.failed) === JSON.stringify(["regression hashes (no result: cancelled or timed out)"]), "038: five lines, regression hashes missing: failed, named with \"(no result: cancelled or timed out)\"", JSON.stringify(v5.failed));
  const vc = RF.checksVerdict(lines(SIX.slice(0, 4)) + "board=cancelled\nregression hashes=timed_out\n", SIX);
  ok(!vc.passed && JSON.stringify(vc.failed) === JSON.stringify(["board", "regression hashes"]), "038: a line cancelled or timed_out: failed (as before), named", JSON.stringify(vc.failed));
  const vx = RF.checksVerdict(lines(SIX) + "test_new.js=success\n", SIX);
  ok(vx.passed && JSON.stringify(vx.extra) === JSON.stringify(["test_new.js"]), "038: an extra unknown line, all expected present and success: passed, the extra listed");
  const vxf = RF.checksVerdict(lines(SIX) + "test_new.js=failure\n", SIX);
  ok(!vxf.passed && vxf.failed[0] === "test_new.js", "038: an extra line that failed still fails the run (every line must be success)");
  ok(!RF.checksVerdict("", SIX).passed && RF.checksVerdict("", SIX).failed.length === 6, "038: nothing reported: all six named as missing");
  // completion: the run folder records the gap, and later readers (no expected list) see the same failure
  const done = RF.completeChecks(lines(SIX.slice(0, 5)), SIX);
  ok(/regression hashes=no_result\n$/.test(done) && JSON.stringify(RF.checksVerdict(done).failed) === JSON.stringify(v5.failed) && RF.checksVerdict(done, SIX).missing.length === 0,
    "038: the completed checks file carries a no_result line, read the same way with or without the expected list");
  ok(RF.completeChecks(lines(SIX), SIX) === lines(SIX), "038: a complete run's checks file is left as it was");
  ok(!RF.checksVerdict(RF.completeChecks(lines(SIX), []), null).passed && !RF.checksVerdict(RF.completeChecks(lines(SIX), null), null).passed, "038: an expected list that couldn't be worked out fails the run");
  // the comment
  ok(RF.commentLines(K, v) === `<!-- release-key: ${K} -->\n<!-- release-expected: 6 -->\n<!-- release-checks: passed -->`, "038: a complete passing run: the same passed line, plus how many checks it expected", RF.commentLines(K, v));
  const c5 = RF.commentLines(K, v5);
  ok(/<!-- release-checks: failed \(regression hashes \(no result: cancelled or timed out\)\) -->$/.test(c5), "038: the comment names the missing check", c5);
  ok(/^Check lines not in the expected list \(reported, not counted against the run\): test_new\.js\./.test(RF.commentLines(K, vx)) && /release-checks: passed -->$/.test(RF.commentLines(K, vx)), "038: an extra line is reported in the comment's visible text; the checks line stays last");
}
{ // The CLI the workflow calls (gather, comment, red run).
  const c5 = RF.commentLines(K, RF.checksVerdict(lines(SIX.slice(0, 5)), SIX));
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "ffrc038-"));
  fs.writeFileSync(path.join(d, "checks.txt"), lines(SIX.slice(0, 5))); fs.writeFileSync(path.join(d, "expected.txt"), SIX.join("\n") + "\n");
  const rf = path.join(__dirname, "release_files.js"), run = (a) => cp.execFileSync("node", [rf].concat(a), { encoding: "utf8" }).trim();
  const before = run(["--comment-lines", "--key", K, "--checks", path.join(d, "checks.txt"), "--expected", path.join(d, "expected.txt")]);
  run(["--complete", "--checks", path.join(d, "checks.txt"), "--expected", path.join(d, "expected.txt")]);
  const after = run(["--comment-lines", "--key", K, "--checks", path.join(d, "checks.txt"), "--expected", path.join(d, "expected.txt")]);
  ok(before === c5 && after === c5, "038: release_files.js --comment-lines --expected prints the same lines, before and after --complete", after);
  console.log(`      example comment lines for a run whose hashes never reported:\n      ${after.split("\n").join("\n      ")}`);
  fs.writeFileSync(path.join(d, "empty.txt"), "");
  ok(/release-checks: failed \(the expected release checks could not be worked out\)/.test(run(["--comment-lines", "--key", K, "--checks", path.join(d, "checks.txt"), "--expected", path.join(d, "empty.txt")])), "038: --comment-lines with an empty expected list fails");
  fs.rmSync(d, { recursive: true, force: true });
}
{ // The expected list is the release-check matrix: a check added to one and not the other fails here.
  const RT = require(path.join(__dirname, "..", "..", "tools", "run-tests.js"));
  const rows = RF.matrixChecks(fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "lab.yml"), "utf8"));
  const cmds = rows.map((r) => r.cmd);
  ok(rows.length >= 2 && cmds.every((c) => c === "hashes" || RT.JOBS.includes(c)), `038: every release-check matrix row is the hashes or a run-tests.js job (${cmds.join(", ")})`);
  ok(RT.JOBS.every((j) => cmds.includes(j)) && cmds.filter((c) => c === "hashes").length >= 1, `038: every run-tests.js job (${RT.JOBS.join(", ")}) and the hashes have a machine in the matrix`);
  const root = path.join(__dirname, "..", ".."), exp = RF.expectedChecks(root);
  const want = RT.select("release", RT.JOBS, root).map((t) => t.name).concat(rows.filter((r) => r.cmd === "hashes").map((r) => r.name));
  const hashNames = rows.filter((r) => r.cmd === "hashes").map((r) => r.name);
  ok(JSON.stringify([...exp].sort()) === JSON.stringify([...new Set(want)].sort()) && hashNames.length > 1 && hashNames.every((n) => exp.includes(n)), `038, 062: the expected list equals the matrix's checks (${exp.length} names, every hash part included)`);
  ok(want.length === new Set(want).size, "038: no two release checks share a name (a shared name would hide a missing one)");
  // Brief 062: the hash parts. Today's rows pass; both boards have every part once; a stray or missing part row is refused.
  ok(RF.hashRowProblems(rows).length === 0, "062: the hash rows are both boards, every part K/N once", RF.hashRowProblems(rows).join("; "));
  const H = (b, p) => ({ name: `regression hashes part ${p} (${b} board)`, cmd: "hashes", board: b, part: p });
  const two = [H("earlier", "1/2"), H("earlier", "2/2"), H("this", "1/2"), H("this", "2/2")];
  ok(RF.hashRowProblems(two).length === 0 && RF.hashRowProblems([{ name: "regression hashes", cmd: "hashes" }]).length === 0, "062: any part count is accepted, and so is the single row of a commit from before 062");
  const bad = [
    ["a part missing", two.slice(0, 3), /this board, part 2\/2: no row/],
    ["a part twice", two.concat([H("this", "2/2")]), /this board, part 2\/2: 2 rows/],
    ["mixed part counts", two.concat([H("this", "3/3")]), /mix part counts/],
    ["a stray hash row with no part", two.concat([{ name: "regression hashes", cmd: "hashes" }]), /needs board/],
    ["an unknown board", two.concat([H("other", "1/2")]), /needs board/]
  ];
  for (const [what, r, re] of bad) { const p = RF.hashRowProblems(r); ok(p.length > 0 && p.some((x) => re.test(x)), `062: ${what} is refused (${p.join("; ")})`); }
  const yml = (r) => "\n  release-checks:\n    strategy:\n      matrix:\n        check:\n" + r.map((x) => `          - { name: "${x.name}", cmd: "${x.cmd}"${x.board ? `, board: "${x.board}"` : ""}${x.part ? `, part: "${x.part}"` : ""} }\n`).join("") + "    steps:\n";
  ok(JSON.stringify(RF.matrixChecks(yml(two))) === JSON.stringify(two), "062: matrixChecks reads each row's board and part");
  let threw = false; try { RF.matrixChecks("x"); } catch (e) { threw = true; }
  ok(!threw && !RF.matrixChecks("x").length, "038: a workflow with no release-checks matrix gives no rows (expectedChecks then fails closed)");
}

// ---------- a scratch history ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ffrc-git-"));
const g = (...a) => cp.execFileSync("git", a, { cwd: tmp, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const write = (f, t) => { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
g("init", "-q", "-b", "main"); g("config", "user.email", "t@example.com"); g("config", "user.name", "test"); g("config", "commit.gpgsign", "false");
for (const f of RF.KEYED.concat(["board/app/main.js"])) write(f, `// ${f}\n`);
write("board/version.js", "const VERSION = { game: null, build: null, date: null, preview: null };\n");
fs.mkdirSync(path.join(tmp, "tools"), { recursive: true });
fs.copyFileSync(path.join(__dirname, "..", "..", "tools", "stamp-version.js"), path.join(tmp, "tools", "stamp-version.js"));
g("add", "-A"); g("commit", "-qm", "base");
write("releases/BASE.json", JSON.stringify({ game: "v3.20.00", build: 25, date: "2026-11-27", commit: g("rev-parse", "HEAD"), merged: [] })); g("add", "-A"); g("commit", "-qm", "baseline");
const main0 = g("rev-parse", "HEAD");

// ---------- a pull request: the plan, from the posted comments ----------
g("checkout", "-qb", "b030"); write("board/watch.js", "// changed\n"); g("add", "-A"); g("commit", "-qm", "watch");
write("board/tests/test_rematch.js", "// fixed comment\n"); g("add", "-A"); g("commit", "-qm", "fix the test (same game key)");
const key = RF.gameKey(tmp, "HEAD");
const planWith = (bodies) => {
  const cwd = process.cwd(); process.chdir(tmp);
  try { return RF.plan(tmp, path.join(tmp, "results"), Object.assign({ number: 1, main: "main" }, RF.planKeys(RF.postedRuns(bodies)))); }
  finally { process.chdir(cwd); }
};
// Since Brief 038 every comment the lab posts carries release-expected; body() alone is a comment from before it.
const body38 = (k, line) => body(k, null) + `\n<!-- release-expected: 6 -->\n<!-- release-checks: ${line} -->`;
const p1 = planWith([body38(key, "failed (test_rematch.js)")]);
ok(p1.release && p1.why.endsWith(`a release run with key ${key} exists but its checks failed: re-checking`), `PR: a key whose only run failed is planned again — why: "${p1.why}"`);
const p2 = planWith([body38(key, "passed")]);
ok(!p2.release && /finished release run with key/.test(p2.why), `PR: a key with a passed run is skipped, as before — why: "${p2.why}"`);
const p3 = planWith([body38(key, "failed (test_rematch.js)"), body38(key, "passed")]);
ok(!p3.release, `PR: a key with one failed and one passed run is skipped — why: "${p3.why}"`);
const p4 = planWith([body(key, null)]);
ok(p4.release && /checks failed: re-checking/.test(p4.why), "PR: a comment with no checks line (posted before 031-2) does not count either");
const p5 = planWith([body38(key, "failed (regression hashes (no result: cancelled or timed out))")]);
ok(p5.release && /checks failed: re-checking/.test(p5.why), "038: PR: a key whose only posted run lacks a check is not skipped");
const p6 = planWith([body(key, "passed")]);
ok(p6.release && /checks failed: re-checking/.test(p6.why), "038: PR: a passed comment from before Brief 038 (no release-expected) is not believed: played once more");
const p7 = planWith([body(key, "passed"), body38(key, "passed")]);
ok(!p7.release, "038: PR: once played again, the new complete passed run is skipped");
const p0 = planWith([]);
ok(p0.release && !/re-checking/.test(p0.why), `PR: no run posted yet: planned, as before — why: "${p0.why}"`);
console.log(`      the three why lines:\n      1. ${p1.why}\n      2. ${p2.why}\n      3. ${p3.why}`);

// ---------- main: the backlog ----------
g("checkout", "-q", "main");
g("checkout", "-qb", "m070"); write("releases/070.json", JSON.stringify({ brief: "070", bump: "YY", rules: null, brain: null, ui: null })); write("board/engine.js", "// 070\n"); g("add", "-A"); g("commit", "-qm", "070");
g("checkout", "-q", "main"); g("merge", "-q", "--no-ff", "-m", "Merge 070", "m070");
g("checkout", "-qb", "m071"); write("releases/071.json", JSON.stringify({ brief: "071", bump: "ZZ", rules: null, brain: null, ui: null })); write("board/app/main.js", "// 071 screen\n"); g("add", "-A"); g("commit", "-qm", "071");
g("checkout", "-q", "main"); g("merge", "-q", "--no-ff", "-m", "Merge 071", "m071");
const fileIn = (results, version, k, outcome, n) => {
  const dir = path.join(results, version, `2026-11-2${n || 8}_release_${version.replace(/\./g, "-")}`); fs.mkdirSync(path.join(dir, "tables"), { recursive: true });
  fs.writeFileSync(path.join(dir, "run.json"), JSON.stringify({ id: path.basename(dir), kind: "release", version, extra: { game_key: k } }));
  fs.writeFileSync(path.join(dir, "tables", "checks.csv"), `check,outcome\nrules,success\ntest_rematch.js,${outcome}\n`);
};
const fresh = (name) => { const r = path.join(tmp, name); fs.mkdirSync(r, { recursive: true }); return r; };
const b0 = RF.backlog(tmp, fresh("r0"), "main");
const v1 = b0.play.version, k1 = b0.play.key;
ok(v1 === "v3.21.00" && b0.play.attempt === 1, `main: ${v1} has no run yet: played (attempt 1)`);
{ // only a failed run filed
  const r = fresh("r1"); fileIn(r, v1, k1, "failure");
  const b = RF.backlog(tmp, r, "main");
  ok(b.play && b.play.version === v1 && b.play.attempt === 2 && !b.same.length, `main: a version whose only filed run failed is played again (attempt ${b.play && b.play.attempt}), and the screen-only version after it gets no "same games as" line pointing at the failed run`);
  const cwd = process.cwd(); process.chdir(tmp);
  try { const pl = RF.plan(tmp, r, null, null); ok(/has a release run with key [0-9a-f]{16} but its checks failed: re-checking/.test(pl.why), `main's why line: "${pl.why}"`); } finally { process.chdir(cwd); }
}
{ // a passed run filed
  const r = fresh("r2"); fileIn(r, v1, k1, "success");
  const b = RF.backlog(tmp, r, "main");
  ok(!b.play && b.same.length === 1 && b.same[0].to === v1, "main: a version with a passed run counts, as before (the screen-only one gets its same-games line)");
}
{ // one failed and one passed
  const r = fresh("r3"); fileIn(r, v1, k1, "failure", 7); fileIn(r, v1, k1, "success", 8);
  const b = RF.backlog(tmp, r, "main");
  ok(!b.play && b.same.length === 1, "main: one failed and one passed run: counts");
}
{ // failed MAX_ATTEMPTS times: left Broken, the backlog moves on (and doesn't loop on the same commit)
  const r = fresh("r4"); for (let i = 0; i < RF.MAX_ATTEMPTS; i++) fileIn(r, v1, k1, "failure", 6 + i);
  const b = RF.backlog(tmp, r, "main");
  ok(b.broken.length === 1 && b.broken[0].version === v1 && b.play && b.play.version !== v1, `main: after ${RF.MAX_ATTEMPTS} failed runs at its own commit, ${v1} is left Broken and the next version is played (${b.play && b.play.version})`);
}
// An open results pull request (lab/*) carrying a run.
const labPr = (name, outcome) => {
  g("checkout", "-qb", name, "main");
  const d = `results/${v1}/2026-11-28_release_x`;
  write(`${d}/run.json`, JSON.stringify({ id: "2026-11-28_release_x", kind: "release", version: v1, extra: { game_key: k1 } }));
  write(`${d}/tables/checks.csv`, `check,outcome\nrules,${outcome}\n`);
  g("add", "-A"); g("commit", "-qm", "Lab results (open pull request)"); g("checkout", "-q", "main");
  return RF.pending(tmp, [name], "main");
};
{
  const w = labPr("lab/failed", "failure");
  const b = RF.backlog(tmp, fresh("r5"), "main", w);
  ok(w.runs.length === 1 && !w.runs[0].passed && b.play && b.play.version === v1 && b.play.attempt === 2, "main: an open results pull request carrying a failed run does not count as filed (played again, attempt 2)");
  // Brief 070-2: the pull request merged between the two reads, so the same run is on main and in the list: one attempt.
  const r5 = fresh("r5b"), fd = path.join(r5, v1, "2026-11-28_release_x"); fs.mkdirSync(path.join(fd, "tables"), { recursive: true });
  fs.writeFileSync(path.join(fd, "run.json"), JSON.stringify({ id: "2026-11-28_release_x", kind: "release", version: v1, extra: { game_key: k1 } })); fs.writeFileSync(path.join(fd, "tables", "checks.csv"), "check,outcome\nrules,failure\n");
  const b5 = RF.backlog(tmp, r5, "main", w);
  ok(b5.play && b5.play.version === v1 && b5.play.attempt === 2, "070-2: a run both on main and in a results pull request read a moment earlier counts as one attempt");
  const w2 = labPr("lab/passed", "success");
  const b2 = RF.backlog(tmp, fresh("r6"), "main", w2);
  ok(w2.runs[0].passed && !b2.play && b2.same.length === 1, "main: one carrying a passed run counts as filed, as before");
}
// ---------- Brief 045: the screen code is the folder board/app/ ----------
{
  const c = RF.classify(["board/app/core.js", "board/app/taps.js", "board/app/a-later-screen.js", "board/app.js", "board/index.html"]);
  ok(c.screen.length === 5 && !c.game.length && !c.other.length, "045: every file under board/app/ (a later one too) is a screen file, never a game file or other", JSON.stringify(c));
  ok(!RF.KEYED.some((f) => f.startsWith("board/app/")), "045: no file under board/app/ is in the game key");
  // The split itself: board/app.js deleted, board/app/*.js added, index.html edited: screen-only, no release run.
  g("checkout", "-q", "main"); g("checkout", "-qb", "b045");
  write("board/app.js", "// the old screen code\n"); write("board/index.html", "<script src=\"app.js\"></script>\n"); g("add", "-A"); g("commit", "-qm", "before the split");
  const before = g("rev-parse", "HEAD");
  g("rm", "-q", "board/app.js"); write("board/app/core.js", "// core\n"); write("board/app/main.js", "// main\n");
  write("board/index.html", "<script src=\"app/core.js\"></script><script src=\"app/main.js\"></script>\n"); g("add", "-A"); g("commit", "-qm", "split");
  const d45 = RF.decidePr(tmp, before, "HEAD", () => false);
  ok(!d45.release && /screen files only/.test(d45.why), `045: the split (app.js deleted, board/app/ added) is screen-only: no release run (${d45.why})`);
}
fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(scratch, { recursive: true, force: true });
console.log(fails ? `\n${fails} check(s) FAILED` : "\nAll release-checks checks passed.");
process.exit(fails ? 1 : 0);
