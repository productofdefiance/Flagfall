#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for "a new version goes live first" (Brief 070), no network. Run: node tools/test_pages_deploy.js
   1. tools/pages-deploy.js: when main's publish counts as waiting, live, ended or unknown; the hold and its limit; a
      GitHub that can't be read never holds anything.
   2. The workflows' own steps, run for real in bash on made-up repositories: "Still main's newest commit?" (a newer
      docs-only merge, a newer board merge, both), the publish step with a push landing in between, and the status page's
      hold, its give-up, and the next run noticing the page is behind. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const PD = require("./pages-deploy.js");
const yaml = require("./vendor/js-yaml.min.js");
const ROOT = path.join(__dirname, "..");
let fails = 0, n = 0;
const ok = (c, m, extra) => { n++; console.log(`  ${c ? "ok" : "FAIL"}: ${m}${c || !extra ? "" : "  (" + extra + ")"}`); if (!c) fails++; };

// 1. The state. gh-pages, newest first; NOW is 10 minutes after main's publish unless said.
const NOW = "2026-12-26T08:10:00Z";
const c = (sha, message, date) => ({ sha, message, date: date || "2026-12-26T08:00:00Z" });
const d = (head_sha, status, conclusion) => ({ name: "pages build and deployment", head_sha, status, conclusion: conclusion || null });
const M = c("m1", "Publish main at abc1234"), OLD = c("s0", "Publish the status page"), LATER = c("s1", "Publish the status page", "2026-12-26T08:05:00Z");
const st = (commits, runs, now, covers) => PD.state(commits, runs, now || NOW, covers);
ok(st([M, OLD], [d("m1", "queued")]) === "waiting" && st([M, OLD], [d("m1", "in_progress")]) === "waiting", "main's deploy queued or running: waiting");
ok(st([M, OLD], [d("m1", "completed", "success")]) === "live", "main's deploy done: live");
ok(st([LATER, M], [d("s1", "queued"), d("m1", "completed", "cancelled")]) === "waiting", "a later push cancelled it and its own deploy waits: still waiting (it carries main's version)");
ok(st([LATER, M], [d("s1", "completed", "success"), d("m1", "completed", "cancelled")]) === "live", "...and live once that later deploy is done");
ok(st([LATER, M], [d("s1", "queued"), d("m1", "completed", "success")]) === "live", "main's version went live; a status page's deploy still waiting holds nobody");
ok(st([M, OLD], [d("s0", "completed", "success")], "2026-12-26T08:00:30Z") === "waiting", "pushed 30 seconds ago, not listed yet: waiting (an older push's deploy doesn't count)");
ok(st([M, OLD], [d("s0", "completed", "success")]) === "unknown" && st([M], [d("m1", "completed", "failure")]) === "ended", "never listed: unknown; failed: ended. Neither holds anybody");
ok(st([OLD], [d("s0", "queued")]) === "clear", "no main publish among the newest pushes: nothing to wait for");
ok(st([M], [{ name: "checks", head_sha: "m1", status: "queued" }]) === "unknown", "only GitHub Pages' own runs count");
ok(st([M], [d("m1", "completed", "success")], NOW, (x) => x === "abc1234") === "live" && st([M], [d("m1", "completed", "success")], NOW, () => false) === "unpublished" && st([OLD], [], NOW, () => true) === "unpublished", "asked about one version: live, or not on gh-pages yet");

const io = (states) => { let t = 0, i = 0; return { calls: () => i, t: () => t, read: () => { const s = states[Math.min(i++, states.length - 1)]; if (s === "!") throw new Error("API"); return s; }, now: () => t, sleep: (ms) => { t += ms; } }; };
const waiting = (s) => s === "waiting";
let x = io(["waiting", "waiting", "live"]), r = PD.poll(x, waiting, 600000, 15000);
ok(r.state === "live" && !r.late && x.t() === 30000, "the hold ends as soon as the deploy is done");
x = io(["waiting"]); r = PD.poll(x, waiting, 600000, 15000);
ok(r.late && x.t() === 600000, "a deploy that never gets a machine: the hold ends at its 10 minutes, and says so");
x = io(["!"]); r = PD.poll(x, waiting, 600000, 15000);
ok(!r.late && r.state === "unreadable" && x.calls() === 2, "GitHub unreadable twice: go ahead");
x = io(["waiting", "!", "waiting", "!", "live"]); r = PD.poll(x, waiting, 600000, 15000);
ok(r.state === "live" && !r.late, "one failed read in between doesn't end the hold");
x = io(["!"]); r = PD.poll(x, waiting, 0, 15000);
ok(!r.late, "unreadable at the limit is not \"still waiting\"");

// 2. The workflows' steps.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pages-"));
const env0 = Object.assign({}, process.env, { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" });
const git = (dir, ...a) => cp.execFileSync("git", a, { cwd: dir, encoding: "utf8", env: env0, stdio: ["ignore", "pipe", "pipe"] }).trim();
const write = (dir, files) => { for (const [f, t] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); } };
const commit = (dir, msg, files) => { write(dir, files); git(dir, "add", "-A"); git(dir, "commit", "-q", "-m", msg); return git(dir, "rev-parse", "HEAD"); };
const steps = (file, job) => yaml.load(fs.readFileSync(path.join(ROOT, ".github", "workflows", file), "utf8")).jobs[job].steps;
const step = (file, job, name) => { const s = steps(file, job).find((y) => String(y.name || "").startsWith(name)); if (!s) throw new Error(`no step "${name}" in ${file}`); return s.run; };
/** Run a step's script as GitHub does (bash -e), with sleeps cut out. → { code, out, output } */
const sh = (script, cwd, env) => {
  const o = path.join(tmp, "output"); fs.writeFileSync(o, "");
  const p = cp.spawnSync("bash", ["-e", "-c", `sleep() { :; }\n${script}`], { cwd, encoding: "utf8", env: Object.assign({}, env0, { GITHUB_OUTPUT: o, GITHUB_STEP_SUMMARY: path.join(tmp, "summary"), RUNNER_TEMP: tmp }, env || {}) });
  return { code: p.status, out: p.stdout + p.stderr, output: fs.readFileSync(o, "utf8") };
};
const origin = (name, files) => { const o = path.join(tmp, name + ".git"), w = path.join(tmp, name); cp.execFileSync("git", ["init", "-q", "--bare", "-b", "main", o], { env: env0 }); cp.execFileSync("git", ["clone", "-q", o, w], { env: env0, stdio: "ignore" }); git(w, "checkout", "-q", "-B", "main"); commit(w, "start", files); git(w, "push", "-q", "origin", "main"); return w; };

// The tip check. Each merge is a real merge commit, as GitHub makes them.
{
  const w = origin("tip", { "board/a.js": "1", "README.md": "1" });
  const merge = (name, files) => { git(w, "checkout", "-q", "-b", name); commit(w, name, files); git(w, "checkout", "-q", "main"); git(w, "merge", "-q", "--no-ff", "--no-edit", name); git(w, "push", "-q", "origin", "main"); return git(w, "rev-parse", "HEAD"); };
  const tip = step("play-links.yml", "publish", "Still main's newest commit?");
  const skips = (sha) => { git(w, "checkout", "-q", "--detach", sha); const q = sh(tip, w, { GITHUB_SHA: sha }); git(w, "checkout", "-q", "main"); if (q.code !== 0) throw new Error(q.out); return /skip=true/.test(q.output); };
  const one = merge("one", { "board/a.js": "2" });
  ok(!skips(one), "tip check: main's newest commit publishes");
  const docs = merge("docs", { "README.md": "2", "flags/070.md": "x" });
  ok(!skips(one), "tip check: a newer docs-only merge doesn't stop it (25 Dec: #210 and #192)");
  const board = merge("board2", { "board/a.js": "3" });
  ok(skips(one) && skips(docs) && !skips(board), "tip check: a newer board merge does, with or without a docs merge in between");
  const docs2 = merge("docs2", { "README.md": "3" });
  ok(skips(one) && !skips(board) && !skips(docs2), "tip check: a board merge, then a docs merge: the older publish stops, the board merge's goes ahead");
  const rel = merge("rel", { "releases/071.json": "{}" });
  ok(skips(board) && !skips(rel), "tip check: a merge that only adds a release counts as a newer version");
}

// The publish step: main's push lands between a preview's copy and its push.
const stub = (code) => `#!/usr/bin/env node\nrequire("fs").appendFileSync(${JSON.stringify(path.join(tmp, "holds"))}, process.argv.slice(2).join(" ") + "\\n"); process.exit(${code});\n`;
const holds = () => { try { return fs.readFileSync(path.join(tmp, "holds"), "utf8").split("\n").filter(Boolean).length; } catch (e) { return 0; } };
const pages = (name) => { const w = origin(name, { "README.md": "1" }); git(w, "checkout", "-q", "--orphan", "gh-pages"); git(w, "rm", "-rfq", "."); commit(w, "Publish the status page", { "index.html": "v1", "engine.js": "same", "pr/7/index.html": "p7", "pr/7/engine.js": "same", "status/board.json": '{"updated":"1","a":1}', "status/index.html": "old", ".nojekyll": "" }); git(w, "push", "-q", "origin", "gh-pages"); return w; };
{
  const w = pages("pub"), work = path.join(tmp, "work");
  cp.execFileSync("git", ["clone", "-q", "-b", "main", path.join(tmp, "pub.git"), work], { env: env0, stdio: "ignore" });
  write(work, { "tools/pages-deploy.js": stub(0) });
  git(work, "fetch", "-q", "--depth", "1", "origin", "gh-pages"); git(work, "worktree", "add", "-q", "site", "FETCH_HEAD"); git(path.join(work, "site"), "checkout", "-q", "-B", "gh-pages");
  fs.rmSync(path.join(work, "site", "pr", "7"), { recursive: true }); write(path.join(work, "site"), { "pr/8/index.html": "p8", "pr/8/engine.js": "same" });
  commit(w, "Publish main at abc1234", { "index.html": "v2", "engine.js": "new" }); git(w, "push", "-q", "origin", "gh-pages");
  const script = step("play-links.yml", "publish", "Publish").replace(/\$\{\{[^}]*(?:\}[^}]+)*?\}\}/g, "PR #8 (opened)");
  const q = sh(script, work, { GITHUB_WORKSPACE: work, GITHUB_EVENT_NAME: "pull_request", GITHUB_SHA: "1234567890" });
  git(w, "fetch", "-q", "origin", "gh-pages");
  const at = (f) => { try { return git(w, "show", `origin/gh-pages:${f}`); } catch (e) { return null; } };
  ok(q.code === 0 && at("index.html") === "v2" && at("engine.js") === "new" && at("pr/8/index.html") === "p8" && at("pr/8/engine.js") === "same" && at("pr/7/index.html") === null && at("status/index.html") === "old",
    "publish: a preview whose push is refused goes on top of main's newer copy; neither overwrites the other", q.out);
  ok(holds() === 2, "publish: the preview asks before each try", String(holds()));
  fs.rmSync(path.join(tmp, "holds"));
  write(path.join(work, "site"), { "index.html": "v3" });
  const m = sh(script, work, { GITHUB_WORKSPACE: work, GITHUB_EVENT_NAME: "push", GITHUB_SHA: "1234567890" });
  ok(m.code === 0 && holds() === 0, "publish: main never holds", m.out);
  write(work, { "tools/pages-deploy.js": stub(3) }); write(path.join(work, "site"), { "pr/8/index.html": "p8b" });
  const l = sh(script, work, { GITHUB_WORKSPACE: work, GITHUB_EVENT_NAME: "pull_request", GITHUB_SHA: "1234567890" });
  git(w, "fetch", "-q", "origin", "gh-pages");
  ok(l.code === 0 && at("pr/8/index.html") === "p8b", "publish: a preview still held at the limit goes ahead", l.out);
}

// The status page: published, given up, and noticed by the next board run.
{
  fs.rmSync(path.join(tmp, "holds"), { force: true });
  const w = pages("stat"), work = path.join(tmp, "statwork"), bin = path.join(tmp, "bin"), bare = path.join(tmp, "stat.git");
  write(work, { "page/index.html": "new", "page/board.json": '{"updated":"2","a":2}' }); write(bin, { gh: "#!/bin/sh\necho 0\n" }); fs.chmodSync(path.join(bin, "gh"), 0o755);
  const env = { GITHUB_WORKSPACE: work, REPO_URL: bare, GITHUB_REPOSITORY: "o/r", PATH: `${bin}:${process.env.PATH}` };
  const script = step("status-board.yml", "publish", "Copy the page to gh-pages");
  const shown = () => { git(w, "fetch", "-q", "origin", "gh-pages"); return git(w, "show", "origin/gh-pages:status/index.html"); };
  write(work, { "tools/pages-deploy.js": stub(3) });
  let q = sh(script, work, env);
  ok(q.code === 0 && shown() === "old" && /Left to the next board run/.test(q.out), "status page: still held at the limit, it pushes nothing and leaves it to the next run", q.out);
  // The next run: same board as the one on the status branch, but the published page is older.
  const behind = (fresh) => {
    const b = path.join(tmp, "build"); fs.rmSync(b, { recursive: true, force: true });
    cp.execFileSync("git", ["clone", "-q", "-b", "main", bare, b], { env: env0, stdio: "ignore" });
    fs.symlinkSync(path.join(ROOT, "sims"), path.join(b, "sims")); write(b, { "status-out/board.json": fresh });
    return sh(step("status-board.yml", "build", "Is the published page behind?"), b).output.trim();
  };
  ok(behind('{"updated":"3","a":2}') === "behind=true", "board: the next run sees the page is behind, though the board hasn't changed since");
  ok(behind('{"updated":"3","a":1}') === "behind=false", "board: a page that says the same (another time aside) isn't behind");
  write(work, { "tools/pages-deploy.js": stub(1) });
  q = sh(script, work, env);
  ok(q.code === 0 && shown() === "new", "status page: a script that breaks doesn't stop the page", q.out);
  fs.rmSync(path.join(work, "tools"), { recursive: true }); write(work, { "page/index.html": "newer" });
  q = sh(script, work, env);
  ok(q.code === 0 && shown() === "newer", "status page: nor does a missing one", q.out);
}
// Which pushes to main get a publish to wait for.
{
  const w = path.join(tmp, "tip"), was = process.cwd(), h = (x2) => git(w, "rev-parse", x2);
  process.chdir(w);
  ok(PD.publishes(h("main~1"), h("main")) === true && PD.publishes(h("main~2"), h("main~1")) === false && PD.publishes("0".repeat(40), h("main")) === true, "a push with a release waits for its publish, a push without one doesn't, an unreadable one does");
  ok(PD.contains(h("main").slice(0, 7), h("main~1")) && PD.contains(h("main"), h("main")) && !PD.contains(h("main~1"), h("main")), "a newer version's publish counts for an older one, never the other way round");
  process.chdir(was);
}
fs.rmSync(tmp, { recursive: true, force: true });

console.log(fails ? `\n${fails} of ${n} checks failed` : `\n${n} checks, 0 failures`);
process.exit(fails ? 1 : 0);
