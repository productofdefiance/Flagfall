#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 061: the results refresh resolves a conflict in an append-only table (results/same.csv, results/nightly.csv).
 * 1. sims/lab/union_csv.js on fixtures: one row added on each side → both rows, newest first, header once; the same id
 *    on both sides → main's row; quoted cells survive; a missing side is refused.
 * 2. refresh.sh for real against a local git remote, with a stand-in `gh` (no network):
 *    - a same.csv conflict (delivery #184's case, 19 Dec): resolved, the index rebuilt, pushed, auto-merge on;
 *    - the old two-file conflict (INDEX.md and index.csv) still resolves, the index rebuilt from the run folders;
 *    - a conflict in any other file is still refused, with the warning, nothing pushed.
 * Run: node sims/lab/test_union_csv.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const { execFileSync } = require("child_process");
const U = require("./union_csv.js");

const LAB = __dirname;
let fails = 0;
const ok = (cond, name, extra) => { console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond || !extra ? "" : "\n      " + extra}`); if (!cond) fails++; };

// ---------- 1. union_csv.js ----------
const HEAD = "id,date,version,kind,brief,tags,question,answer,path,commit,finished";
const row = (id, date, finished, answer) => `${id},${date},v4.0${id.slice(-1)}.00,same,,same,Did it change?,${answer || "same games"},v4.00.00/x,abc,${finished}`;
const base = [row("2026-12-17_same-v4.06.01", "2026-12-17", "2026-12-17T21:30:50.870Z")];
const mainText = [HEAD, row("2026-12-18_same-v4.08.02", "2026-12-18", "2026-12-18T22:00:00.000Z"), ...base].join("\n") + "\n";
const branchText = [HEAD, row("2026-12-18_same-v4.08.01", "2026-12-18", "2026-12-18T04:42:48.011Z"), ...base].join("\n") + "\n";
{
  const out = U.union(mainText, branchText).split("\n").filter(Boolean);
  ok(out[0] === HEAD && out.filter((l) => l === HEAD).length === 1, "union: the header once");
  ok(out.length === 4 && out[1].startsWith("2026-12-18_same-v4.08.02") && out[2].startsWith("2026-12-18_same-v4.08.01") && out[3].startsWith("2026-12-17_same-v4.06.01"),
    "union: one row added on each side → both rows, newest first by date then finished; the shared row once", out.join(" | "));
  const dupMain = [HEAD, row("2026-12-18_same-v4.08.01", "2026-12-18", "2026-12-18T04:42:48.011Z", "main's answer")].join("\n") + "\n";
  const dupBranch = [HEAD, row("2026-12-18_same-v4.08.01", "2026-12-18", "2026-12-18T04:42:48.011Z", "the branch's answer")].join("\n") + "\n";
  const d = U.union(dupMain, dupBranch).split("\n").filter(Boolean);
  ok(d.length === 2 && /main's answer/.test(d[1]), "union: the same id on both sides keeps main's row", d.join(" | "));
  const quoted = [HEAD, '2026-12-19_same-v4.09.01,2026-12-19,v4.09.01,same,,same,"Did it change, at all?","same games, as ""before""",v/x,abc,2026-12-19T01:00:00Z'].join("\n") + "\n";
  const q = U.rowsOf(U.union(quoted, branchText)).rows;
  ok(q[0].question === "Did it change, at all?" && q[0].answer === 'same games, as "before"', "union: quoted cells (commas, quotes) survive");
  const extra = U.union(mainText, branchText.replace(HEAD, HEAD + ",note").replace(/(04:42:48\.011Z)/, "$1,hello")).split("\n")[0];
  ok(extra === HEAD + ",note", "union: main's columns, then a column only the branch has");
}

// ---------- 2. refresh.sh against a local remote ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "union-"));
const bin = path.join(tmp, "bin");
fs.mkdirSync(bin);
fs.writeFileSync(path.join(bin, "gh"), `#!/usr/bin/env bash
echo "$*" >> "$GH_LOG"
case "$1 $2" in
  "api user") exit 1 ;;
  "pr list") echo "$STUB_PRS" ;;
esac
exit 0
`, { mode: 0o755 });
const sh = (args, cwd, env) => execFileSync(args[0], args.slice(1), { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] }).toString();

/* o.conflict: "same" (both sides add a same.csv row), "index" (both sides change INDEX.md and index.csv), "other"
   (both sides change a run folder's file, plus same.csv). */
function refreshCase(name, conflict) {
  const dir = fs.mkdtempSync(path.join(tmp, `${name}-`));
  const remote = path.join(dir, "remote.git"), seed = path.join(dir, "seed"), work = path.join(dir, "work");
  const g = (cwd, ...a) => sh(["git", "-c", "user.name=t", "-c", "user.email=t@t", ...a], cwd);
  const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(seed, f)), { recursive: true }); fs.writeFileSync(path.join(seed, f), t); };
  sh(["git", "init", "-q", "--bare", remote], dir);
  sh(["git", "init", "-q", "-b", "main", seed], dir);
  // the lab's own scripts, so refresh.sh can call them from the clone
  for (const f of ["refresh.sh", "lab_key.sh", "index.js", "union_csv.js"]) w(`sims/lab/${f}`, fs.readFileSync(path.join(LAB, f), "utf8"));
  w("results/same.csv", [HEAD, ...base].join("\n") + "\n");
  w("results/INDEX.md", "old index\n"); w("results/index.csv", "id\nold\n");
  w("results/v4.00.00/run1/notes.txt", "start\n");
  g(seed, "add", "-A"); g(seed, "commit", "-q", "-m", "start");
  g(seed, "remote", "add", "origin", remote); g(seed, "push", "-q", "origin", "main");
  // the delivery
  g(seed, "checkout", "-q", "-b", "lab/1");
  if (conflict === "same" || conflict === "other") w("results/same.csv", branchText);
  if (conflict === "index") { w("results/INDEX.md", "branch index\n"); w("results/index.csv", "id\nbranch\n"); }
  if (conflict === "other") w("results/v4.00.00/run1/notes.txt", "the branch's notes\n");
  g(seed, "add", "-A"); g(seed, "commit", "-q", "-m", "Lab results"); g(seed, "push", "-q", "origin", "lab/1");
  // main moves on with its own rows
  g(seed, "checkout", "-q", "main");
  if (conflict === "same" || conflict === "other") w("results/same.csv", mainText);
  if (conflict === "index") { w("results/INDEX.md", "main index\n"); w("results/index.csv", "id\nmain\n"); }
  if (conflict === "other") w("results/v4.00.00/run1/notes.txt", "main's notes\n");
  g(seed, "commit", "-qam", "main moves on"); g(seed, "push", "-q", "origin", "main");
  sh(["git", "clone", "-q", "-b", "main", remote, work], dir);
  const before = sh(["git", "--git-dir", remote, "rev-parse", "lab/1"], dir).trim();
  const log = path.join(dir, "gh.log"); fs.writeFileSync(log, "");
  const out = sh(["bash", path.join(work, "sims", "lab", "refresh.sh")], work, { PATH: `${bin}:${process.env.PATH}`, GH_LOG: log, STUB_PRS: "7 lab/1", GITHUB_REPOSITORY: "o/r" });
  const after = sh(["git", "--git-dir", remote, "rev-parse", "lab/1"], dir).trim();
  const show = (f) => { try { return sh(["git", "--git-dir", remote, "show", `lab/1:${f}`], dir); } catch (e) { return null; } };
  return { out, moved: after !== before, show, calls: fs.readFileSync(log, "utf8").split("\n").filter(Boolean) };
}
{
  const r = refreshCase("same", "same");
  const same = (r.show("results/same.csv") || "").split("\n").filter(Boolean);
  ok(r.moved && /refreshed #7/.test(r.out), "refresh: a same.csv conflict is resolved and pushed (not left with a warning)", r.out);
  ok(same.length === 4 && same[0] === HEAD && same[1].startsWith("2026-12-18_same-v4.08.02") && same[2].startsWith("2026-12-18_same-v4.08.01") && !/<<<<<<<|>>>>>>>/.test(same.join("\n")),
    "refresh: same.csv keeps both sides' rows, newest first, header once, no conflict markers", same.join(" | "));
  const idx = r.show("results/index.csv") || "";
  ok(/2026-12-18_same-v4\.08\.02/.test(idx) && /2026-12-18_same-v4\.08\.01/.test(idx) && !/<<<<<<</.test(r.show("results/INDEX.md") || "<<<<<<<"), "refresh: the index is rebuilt and lists both rows", idx);
  ok(r.calls.some((c) => /^pr merge 7 --auto/.test(c)), "refresh: auto-merge turned on again");
}
{
  const r = refreshCase("index", "index");
  ok(r.moved && /refreshed #7/.test(r.out) && /^id,date,version/.test(r.show("results/index.csv") || "") && /# Results index/.test(r.show("results/INDEX.md") || ""),
    "refresh: the old two-file conflict (INDEX.md, index.csv) still resolves, the index rebuilt from the run folders", r.out);
}
{
  const r = refreshCase("other", "other");
  ok(!r.moved && /::warning::#7 conflicts outside the index files and append-only tables; left for a person: results\/v4\.00\.00\/run1\/notes\.txt/.test(r.out) && !r.calls.some((c) => /^pr merge/.test(c)),
    "refresh: a conflict in any other file is still refused, with the warning, nothing pushed", r.out);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} check(s) failed.` : "\nAll union_csv checks passed.");
process.exit(fails ? 1 : 0);
