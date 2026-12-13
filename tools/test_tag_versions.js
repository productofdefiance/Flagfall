#!/usr/bin/env node
// @test job=rules quick=yes release=no night=no
/* Brief 048: version tags on main (tools/tag-versions.js), on a real scratch repository with a bare "origin".
 * The history: a baseline, two releases files in one commit (two versions, one commit), a YY build, a none follow-up
 * (no new version), a board-only fix with a ZZ. Checks: the tags pushed are exactly the versions stamp-version.js's
 * --history names, each on the first commit that produced it, annotated and dated with that commit; a second run
 * pushes nothing; a newly merged version gets its tag on the next run; a tag already on another commit stops the run
 * with nothing pushed (an ASK), and is never moved.
 * Run: node tools/test_tag_versions.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const SV = require("./stamp-version.js"), TV = require("./tag-versions.js");
let fails = 0;
const ok = (c, m, extra) => { console.log(`${c ? "PASS" : "FAIL"}  ${m}`); if (!c) { fails++; if (extra) console.log("      " + extra); } };

const top = fs.mkdtempSync(path.join(os.tmpdir(), "fftags-"));
const bare = path.join(top, "origin.git"), tmp = path.join(top, "work");
const env = Object.assign({}, process.env, { GIT_AUTHOR_NAME: "test", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "test", GIT_COMMITTER_EMAIL: "t@example.com" });
// The tagger identity for tag-versions.js itself (a test machine may have no git identity; play-links sets the bot's).
Object.assign(process.env, { GIT_COMMITTER_NAME: "test", GIT_COMMITTER_EMAIL: "t@example.com" });
const run = (cwd, a) => cp.execFileSync("git", a, { cwd, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] }).trim();
const g = (...a) => run(tmp, a);
const write = (f, t) => { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
const rel = (id, bump) => JSON.stringify({ brief: id, bump, rules: null, brain: null, ui: null });
cp.execFileSync("git", ["init", "-q", "--bare", "-b", "main", bare]);
fs.mkdirSync(tmp);
g("init", "-q", "-b", "main"); g("config", "commit.gpgsign", "false"); g("config", "tag.gpgsign", "false"); g("remote", "add", "origin", bare);

let day = 1;
function commit(msg, files) {
  for (const [f, t] of Object.entries(files)) write(f, t);
  g("add", "-A");
  const d = `2026-12-${String(day++).padStart(2, "0")}T12:00:00Z`;
  cp.execFileSync("git", ["commit", "-qm", msg], { cwd: tmp, env: Object.assign({}, env, { GIT_AUTHOR_DATE: d, GIT_COMMITTER_DATE: d }) });
  return g("rev-parse", "HEAD");
}
const base = commit("baseline", { "board/engine.js": "// 0\n", "README.md": "x\n" });
const c1 = commit("031 and 032 in one commit", { "releases/BASE.json": JSON.stringify({ game: "v3.20.00", build: 25, date: "2026-12-01", commit: base }),
  "releases/031.json": rel("031", "ZZ"), "releases/032.json": rel("032", "ZZ"), "board/engine.js": "// 1\n" });
const c2 = commit("030 YY", { "releases/030.json": rel("030", "YY"), "board/engine.js": "// 2\n" });
commit("031-2 none (no new version)", { "releases/031-2.json": rel("031-2", "none") });
commit("docs only", { "README.md": "y\n" });
const c3 = commit("034 ZZ fix", { "releases/034.json": rel("034", "ZZ"), "board/engine.js": "// 3\n" });
g("push", "-q", "origin", "main");

const want = TV.wanted(SV.countAt(tmp, "HEAD").history, SV.readBase(tmp));
const expected = [["v3.20.00", base], ["v3.20.01", c1], ["v3.20.02", c1], ["v3.21.00", c2], ["v3.21.01", c3]];
ok(JSON.stringify(want.map((w) => [w.tag, w.sha])) === JSON.stringify(expected), "the tags asked for: the baseline on the commit BASE.json names (F048-1), then one per version in --history, on the first commit that produced it (two on one commit when two releases files landed together; none for a none bump)", JSON.stringify(want.map((w) => [w.tag, w.sha.slice(0, 7)])));

const remoteNow = () => TV.remoteTags(tmp, "origin");
const dry = TV.run(tmp, { dryRun: true });
ok(dry.create.length === 5 && Object.keys(remoteNow()).length === 0, "a dry run lists the five tags and pushes nothing");

const first = TV.run(tmp, {});
const pushed = remoteNow();
ok(first.create.length === 5 && JSON.stringify(Object.entries(pushed).sort()) === JSON.stringify(expected.slice().sort()), "the first run (the backfill) pushes exactly those tags, each on its commit", JSON.stringify(pushed));
ok(run(bare, ["cat-file", "-t", "v3.21.00"]) === "tag", "the tags are annotated");
ok(/v3\.20\.00 · baseline \(Brief 031\) · Build 25/.test(run(bare, ["tag", "-l", "--format=%(contents)", "v3.20.00"])), "the baseline tag says it is the baseline");
ok(/Brief 030 · YY · Build 27/.test(run(bare, ["tag", "-l", "--format=%(contents)", "v3.21.00"])), "the tag message names the brief, the bump and the build");
ok(run(bare, ["tag", "-l", "--format=%(taggerdate:iso-strict)", "v3.21.00"]).startsWith("2026-12-03"), "the tag is dated with its commit, so the Tags page reads in merge order");

const second = TV.run(tmp, {});
ok(second.create.length === 0 && second.have.length === 5 && JSON.stringify(remoteNow()) === JSON.stringify(pushed), "a second run pushes nothing");

// A fresh clone (as on GitHub: the tags come from the remote) also pushes nothing.
const clone = path.join(top, "clone");
cp.execFileSync("git", ["clone", "-q", bare, clone], { env });
ok(TV.run(clone, {}).create.length === 0, "a fresh clone of the tagged repository pushes nothing");

// The next merge: a new version, tagged on its own commit by the next run; the old tags stay put.
const c4 = commit("035 YY", { "releases/035.json": rel("035", "YY"), "board/engine.js": "// 4\n" });
g("push", "-q", "origin", "main");
const third = TV.run(tmp, {});
ok(third.create.length === 1 && third.create[0].tag === "v3.22.00" && remoteNow()["v3.22.00"] === c4 && remoteNow()["v3.20.01"] === c1, "a newly merged version gets its tag on the next run; older tags don't move");

// A tag already on another commit: the count changed. Nothing pushed, nothing moved, an ASK.
const c5 = commit("036 ZZ", { "releases/036.json": rel("036", "ZZ"), "board/engine.js": "// 5\n" });
g("push", "-q", "origin", "main");
run(clone, ["fetch", "-q", "origin"]);
run(clone, ["tag", "v3.22.01", c4]); run(clone, ["push", "-q", "origin", "refs/tags/v3.22.01"]);   // someone's stray tag, on the wrong commit
let err = null;
try { TV.run(tmp, {}); } catch (e) { err = e; }
ok(err && /count changed/.test(err.message) && /ASK/.test(err.message) && /v3\.22\.01/.test(err.message), "a tag on another commit stops the run and asks for an ASK", err && err.message);
ok(remoteNow()["v3.22.01"] === c4 && c5 !== c4, "…and the tag is not moved");
let cli = null;
try { cp.execFileSync("node", [path.join(__dirname, "tag-versions.js"), "--repo", tmp], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { cli = e; }
ok(cli && cli.status === 1 && /ASK/.test(String(cli.stderr)), "the command line exits with an error on a clash (play-links shows a red step)");

// The pure plan: a local tag on another commit (not yet pushed) is a clash too.
const p = TV.plan([{ tag: "v1.00.00", sha: "a" }, { tag: "v1.00.01", sha: "b" }, { tag: "v1.01.00", sha: "c" }], { "v1.00.00": "a" }, (t) => (t === "v1.00.01" ? "z" : null));
ok(p.have.join() === "v1.00.00" && p.clash.length === 1 && p.clash[0].where === "local" && p.create.map((w) => w.tag).join() === "v1.01.00", "plan: in place, a local clash, and one to create");

fs.rmSync(top, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAILED` : "\nAll version-tag checks passed.");
process.exit(fails ? 1 : 0);
