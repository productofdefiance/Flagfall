// When a release run is needed (Brief 031 with amendments 2 and 6).
//
// The game key: a hash of everything that decides which games a release run plays: the six game files (the rules,
// the bot, the brains, the numbers, the fields, and watch.js, through which the lab plays every game),
// board/tests/rng.js (seeds every lab game) and the lab's play scripts (sims/lab/play.js, order.js, plan.js).
// It is read from git's own file ids, so it needs no file contents and works in a blobless clone.
//
// A pull request: decided from the whole pull request against its merge-base with main, on every run (never from
// the last push). A release run is needed when the game key differs from the merge-base's, when its releases file
// names a new `rules` or `brain`. Another board file (neither game nor screen, e.g. abilities.js or primer/) needs none:
// with the key unchanged, the game files are the same, and they load only game files (test_game_files.js, Brief 057),
// so no other file can change a game (F062-1, the Editor, 21 Dec: the replay-hash comparison that stood here took
// about 68 minutes inside the plan's 10-minute job). It is skipped only when a finished run with the same key exists and its checks passed (the lab's comment on
// the pull request carries the key and a machine-readable checks line; Brief 031-2). A key whose runs all failed
// their checks is planned again: the game key fingerprints the games, not the checks, so a later commit that fixes a
// test keeps the same key.
//
// main: each lab run lists every version since the baseline that has neither a filed release run nor a "same games as"
// line. Oldest first: a version whose key matches a filed release run (and that names no new rules or brain) gets a
// "same games as" line; the first one that doesn't is played at its own commit. Brief 031-2: only a run whose checks
// passed counts (as that version's run, or as the run a "same games as" line points to). A version whose run failed
// its checks is played again at its own commit, at most MAX_ATTEMPTS times in all (one retry catches a flaky machine;
// the same commit fails the same way after that), then it stays Broken and the backlog moves on (flag F031-2-1). If more are left, the lab starts
// itself again. So merges close together never drop a release run, though GitHub keeps only one waiting lab run.
//   node sims/lab/release_files.js --base <commit> [--head HEAD]   the pull request decision, as JSON
//   node sims/lab/release_files.js --main [--results results]      main's backlog, as JSON
//   node sims/lab/release_files.js --keyed-same --base <commit> [--head HEAD]   Brief 057: fail unless every keyed file
//                                                                    is identical (the screen-only fast check)
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");

const GAME = ["engine.js", "bot.js", "brain.js", "data.js", "fields.js", "watch.js", "squad.js"].map((f) => `board/${f}`);
// botworker.js (Brief 034) is the board's own way of calling the bot off the screen's thread: the lab never loads it, so
// it can't change which games the lab plays (sims/lab/board_check.js proves the board's worker plays the lab's moves).
// fx.js (Brief 039) is the attack overlay: drawing and timing only, loaded by the board's page and never by the lab.
// board/app/ (Brief 045) is the screen code, one file per screen area: the whole folder is screen, so a later screen file
// is never counted as a game file or as "other". board/app.js (the screen code before Brief 045) stays listed so the
// pull request that deleted it, and older commits, still read as screen-only.
const SCREEN = ["app.js", "ui.js", "skin.js", "index.html", "botworker.js", "fx.js"].map((f) => `board/${f}`);
const SCREEN_DIR = "board/app/";
const isScreen = (f) => SCREEN.includes(f) || f.startsWith(SCREEN_DIR);
const KEYED = GAME.concat(["board/tests/rng.js", "sims/lab/play.js", "sims/lab/order.js", "sims/lab/plan.js"]);
// Never part of a game: the stamped version line and the tests (rng.js is in the key on its own).
const IGNORED = (f) => f === "board/version.js" || f.startsWith("board/tests/");

// Brief 031-2: runs at a version's own commit before the backlog gives up on it (it then shows as Broken).
const MAX_ATTEMPTS = 2;

const git = (root, args) => cp.execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });

/** Sort changed paths into game, screen and other board files (non-board paths are dropped). */
function classify(files) {
  const board = files.filter((f) => f.startsWith("board/") && !IGNORED(f));
  return { game: board.filter((f) => GAME.includes(f)), screen: board.filter(isScreen), other: board.filter((f) => !GAME.includes(f) && !isScreen(f)) };
}
/** Docs only: every path is under briefs/ or flags/, or a .md file outside board/ and sims/. */
function docsOnly(files) {
  return files.length > 0 && files.every((f) => /^(briefs|flags)\//.test(f) || (/\.md$/.test(f) && !/^(board|sims)\//.test(f)));
}
/** The game key at a commit: sha-256 over the git ids of the keyed files (a missing file counts as "-"). */
function gameKey(root, ref) {
  const h = require("crypto").createHash("sha256");
  for (const f of KEYED) { let id = "-"; try { id = git(root, ["rev-parse", `${ref}:${f}`]).trim(); } catch (e) { id = "-"; } h.update(`${f} ${id}\n`); }
  return h.digest("hex").slice(0, 16);
}
/** Brief 057: the git file id of every keyed file at a commit ("-" when absent): { file: id }. */
function keyedIds(root, ref) {
  const out = {};
  for (const f of KEYED) { let id = "-"; try { id = git(root, ["rev-parse", `${ref}:${f}`]).trim(); } catch (e) { id = "-"; } out[f] = id; }
  return out;
}
/** Brief 057: the keyed files whose ids differ between two { file: id } maps (same id, or both absent, is unchanged). */
function keyedDiff(baseIds, headIds) {
  return KEYED.filter((f) => (baseIds[f] || "-") !== (headIds[f] || "-"));
}
/** The releases file a range adds, parsed (null if none). */
function releaseAdded(root, from, to) {
  const SV = require(path.resolve(root, "tools", "stamp-version.js"));
  const id = SV.prBrief(root, from, to);
  if (!id) return null;
  try { return Object.assign({ id }, JSON.parse(git(root, ["show", `${to}:releases/${id}.json`]))); } catch (e) { return null; }
}

/** Brief 038: the outcome written for an expected release check that never reported (cancelled, timed out, or its
    machine never wrote its line), and how such a check is named in the verdict. */
const NO_RESULT = "no_result";
const noResultName = (n) => `${n} (no result: cancelled or timed out)`;
/** Brief 038: the rows of the release-checks job's matrix in lab.yml: [{ name, cmd }]. The workflow is the one place
    that says which machines a release run starts, so the expected list is read from it, never kept by hand. */
function matrixChecks(ymlText) {
  const m = /\n  release-checks:\n[\s\S]*?\n      matrix:\n        check:\n((?:          - \{[^\n]*\}\n)+)/.exec(String(ymlText || ""));
  if (!m) return [];
  return m[1].split("\n").filter(Boolean).map((l) => {
    const name = /name:\s*"([^"]*)"/.exec(l), cmd = /cmd:\s*"([^"]*)"/.exec(l);
    const board = /board:\s*"([^"]*)"/.exec(l), part = /part:\s*"([^"]*)"/.exec(l);
    return Object.assign({ name: name ? name[1] : "", cmd: cmd ? cmd[1] : "" }, board ? { board: board[1] } : {}, part ? { part: part[1] } : {});
  });
}
/** Brief 062: what is wrong with the matrix's hash rows, as sentences (none: []). The hashes run in parts: every hash
    row names a board (earlier or this) and a part K/N, all with one N, and each board has every part 1..N exactly
    once. A single hash row with neither (the form before Brief 062) is accepted, so older commits still read. */
function hashRowProblems(rows) {
  const h = rows.filter((r) => r.cmd === "hashes");
  if (!h.length) return ["no hash rows"];
  if (h.length === 1 && !h[0].board && !h[0].part) return [];
  const out = [], ns = new Set();
  for (const r of h) {
    const m = /^(\d+)\/(\d+)$/.exec(r.part || "");
    if (!["earlier", "this"].includes(r.board) || !m || +m[1] < 1 || +m[1] > +m[2]) out.push(`hash row "${r.name}" needs board "earlier" or "this" and a part K/N`);
    else ns.add(+m[2]);
  }
  if (out.length) return out;
  if (ns.size !== 1) return [`the hash rows mix part counts (${[...ns].join(", ")}): list every K/N for one N`];
  const n = [...ns][0];
  for (const b of ["earlier", "this"]) for (let k = 1; k <= n; k++) {
    const c = h.filter((r) => r.board === b && r.part === `${k}/${n}`).length;
    if (c !== 1) out.push(`${b} board, part ${k}/${n}: ${c ? `${c} rows` : "no row"}`);
  }
  return out;
}
/** Brief 038: every check name a release run at `ref` should report, from the same sources that build its checks:
    the release-checks matrix in lab.yml and the test list of tools/run-tests.js (each test's release level), both read
    as they are at `ref` (the working tree when ref is omitted). The replay-hash row reports under its matrix name.
    Returns null when `ref` predates the generated test list (Brief 031): nothing to check against. Throws when a
    matrix row is neither the hashes nor one of run-tests.js's jobs (the two would have drifted).
    Brief 062: matrixRef, when given, is the commit whose lab.yml started the machines (the workflow that ran); the
    rows are read from it instead, since an older commit played by main's backlog may list other rows (the hashes in
    one row before Brief 062, in parts since). Each hash part row reports under its own name. */
function expectedChecks(root, ref, matrixRef) {
  const RT = require(path.join(__dirname, "..", "..", "tools", "run-tests.js"));
  let dir = root, tmp = null;
  if (ref) {
    const want = ["board/tests", "sims/lab", "sims/status", "tools", ".github"];
    const have = git(root, ["ls-tree", "--name-only", ref, "--", ...want]).split("\n").filter(Boolean);
    if (!have.includes("tools")) return null;
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ffexp-"));
    cp.execSync(`git -C "${root}" archive "${ref}" ${have.map((h) => `"${h}"`).join(" ")} | tar -x -C "${tmp}"`);
    dir = tmp;
  }
  try {
    if (!fs.existsSync(path.join(dir, "tools", "run-tests.js"))) return null;
    const rows = matrixChecks(matrixRef ? git(root, ["show", `${matrixRef}:.github/workflows/lab.yml`]) : fs.readFileSync(path.join(dir, ".github", "workflows", "lab.yml"), "utf8"));
    if (!rows.length) throw new Error("lab.yml has no release-checks matrix");
    const hp = hashRowProblems(rows);
    if (hp.length) throw new Error(`release-checks matrix: ${hp.join("; ")}`);
    const out = [];
    for (const r of rows) {
      if (r.cmd === "hashes") out.push(r.name);
      else if (RT.JOBS.includes(r.cmd)) out.push(...RT.select("release", [r.cmd], dir).map((t) => t.name));
      else throw new Error(`release-checks matrix row "${r.name}" runs "${r.cmd}", which is neither the hashes nor a run-tests.js job (${RT.JOBS.join(", ")})`);
    }
    return [...new Set(out)];
  } finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); }
}
/** Brief 031-2 and 038: the release checks' verdict from their "name=outcome" lines (checks.txt, or the rows of
    tables/checks.csv). { passed, failed: [names], missing: [names], extra: [names] }. No check at all is not a pass.
    With `expected` (expectedChecks), a run passes only when every expected check has a line and every line is
    success: an expected check with no line is failed and named "<name> (no result: cancelled or timed out)"; a line
    no one expected is listed in `extra` and fails the run only if its own outcome isn't success. */
function checksVerdict(text, expected) {
  const cl = String(text || "").split("\n").map((l) => l.trim()).filter((l) => l && l !== "check,outcome")
    .map((l) => { const i = Math.max(l.lastIndexOf("="), l.lastIndexOf(",")); return [l.slice(0, i).replace(/^"|"$/g, ""), l.slice(i + 1)]; });
  const names = new Set(cl.map(([n]) => n));
  const missing = expected ? expected.filter((n) => !names.has(n)) : [];
  const extra = expected ? [...names].filter((n) => !expected.includes(n)) : [];
  if (!cl.length && !missing.length) return { passed: false, failed: ["no check ran"], missing, extra };
  const failed = cl.filter(([, o]) => o !== "success").map(([n, o]) => (o === NO_RESULT ? noResultName(n) : n)).concat(missing.map(noResultName));
  const v = { passed: !failed.length, failed, missing, extra };
  if (expected) v.expected = expected.length;
  return v;
}
/** Brief 038: the checks file with a "<name>=no_result" line added for each expected check that never reported, so
    the run folder (tables/checks.csv, SUMMARY.md) and everything that reads it later record the gap. An unreadable
    expected list (null or empty) adds one failed line: a run is never passed without knowing what it should have. */
function completeChecks(text, expected) {
  const t = String(text || "").replace(/\s*$/, "");
  const add = !expected || !expected.length ? ["expected release checks (list could not be worked out)=failure"]
    : checksVerdict(t, expected).missing.map((n) => `${n}=${NO_RESULT}`);
  return (t ? t + "\n" : "") + add.map((l) => l + "\n").join("");
}
/** The machine-readable lines of the lab's release comment on a pull request (hidden HTML comments). why: an
    extra reason the run fails (machines that failed while playing). Brief 038: a verdict judged against the expected
    list adds "release-expected: N" (how many checks it expected), the mark the planner needs before it believes a
    passed comment; unexpected lines get one visible sentence above. The checks line stays last. */
function commentLines(key, verdict, why) {
  const failed = (verdict && verdict.failed ? verdict.failed : ["no check ran"]).concat(why ? [why] : []);
  const ok = verdict && verdict.passed && !why;
  const extra = verdict && verdict.extra && verdict.extra.length ? `Check lines not in the expected list (reported, not counted against the run): ${verdict.extra.join(", ")}.\n\n` : "";
  const exp = verdict && typeof verdict.expected === "number" ? `\n<!-- release-expected: ${verdict.expected} -->` : "";
  return `${extra}<!-- release-key: ${key} -->${exp}\n<!-- release-checks: ${ok ? "passed" : `failed (${failed.join(", ").replace(/-->/g, "")})`} -->`;
}
/** The release runs posted on a pull request, from the lab's comment bodies, oldest first:
    [{ key, passed, verified }]. A comment with a key but no checks line (posted before Brief 031-2) is not a pass.
    verified (Brief 038): its verdict was judged against the expected list (it carries "release-expected"). A passed
    comment without it (posted before Brief 038) may hide a check that never reported: the planner doesn't believe it,
    so its key is played once more; the status board still reads it as posted. */
function postedRuns(bodies) {
  const out = [];
  for (const b of bodies || []) {
    const k = /<!-- release-key: ([0-9a-f]{16}) -->/.exec(b);
    if (!k) continue;
    const c = /<!-- release-checks: (passed|failed\b[^\n]*?) -->/.exec(b);
    out.push({ key: k[1], passed: !!c && c[1] === "passed", verified: /<!-- release-expected: \d+ -->/.test(b) });
  }
  return out;
}
/** The planner's reading of the posted runs (Brief 031-2, 038): keysDone holds the keys with a verified passed run;
    keysFailed the other posted keys (failed, or passed before Brief 038), which are played again. */
function planKeys(runs) {
  const keysDone = [...new Set(runs.filter((r) => r.passed && r.verified).map((r) => r.key))];
  return { keysDone, keysFailed: [...new Set(runs.filter((r) => !keysDone.includes(r.key)).map((r) => r.key))] };
}
/** The pull request's latest release run: "pass", "fail" or null (none posted). The status board reads it. */
function latestRelease(bodies) {
  const r = postedRuns(bodies);
  return r.length ? (r[r.length - 1].passed ? "pass" : "fail") : null;
}

/** The pull request decision: { release, why, key, baseKey, from } for head against its merge-base with main.
    done(key) → true when a finished release run with that key exists and its checks passed. failed(key) → true when
    a run with that key exists but its checks failed (Brief 031-2: planned again, on the current commit). */
function decidePr(root, main, head, done, failed) {
  head = head || "HEAD";
  const from = git(root, ["merge-base", main, head]).trim();
  const key = gameKey(root, head), baseKey = gameKey(root, from);
  const files = git(root, ["diff", "--name-only", "--no-renames", from, head]).split("\n").filter(Boolean);
  const c = classify(files), rel = releaseAdded(root, from, head);
  let why = null;
  if (key !== baseKey) why = `the game key changed (${KEYED.filter((f) => files.includes(f)).join(", ") || "keyed files"})`;
  else if (rel && (rel.rules || rel.brain)) why = `releases/${rel.id}.json names ${rel.rules ? `rules ${rel.rules}` : ""}${rel.rules && rel.brain ? " and " : ""}${rel.brain ? `brain ${rel.brain}` : ""}`;
  if (!why) {
    const whyNot = c.other.length ? `the game key is unchanged and the game files load only game files (Brief 057), so ${c.other.join(", ")} can't change a game`
      : c.screen.length ? `screen files only: ${c.screen.join(", ")}` : "the game is unchanged";
    return { release: false, why: whyNot, key, baseKey, from };
  }
  if (done && done(key)) return { release: false, why: `${why}, but a finished release run with key ${key} exists`, key, baseKey, from };
  if (failed && failed(key)) return { release: true, why: `${why}; a release run with key ${key} exists but its checks failed: re-checking`, key, baseKey, from, recheck: true };
  return { release: true, why, key, baseKey, from };
}

/** Filed release runs and "same games as" lines: { runs: [{ version, key, path, passed }], same: Set(version) }. */
function filed(root, results) {
  const idx = require("./index.js");
  const rows = idx.collect(results);
  const runs = [];
  for (const r of rows.filter((x) => x.kind === "release" && x.path)) {
    let key = null, passed = false;
    try {
      const run = JSON.parse(fs.readFileSync(path.join(results, r.path, "run.json"), "utf8"));
      key = (run.extra && run.extra.game_key) || (run.commit ? gameKey(root, run.commit) : null);
    } catch (e) { key = null; }
    // Brief 031-2: the run's own checks table; a run without one (or with a check that failed) is not a pass.
    try { passed = checksVerdict(fs.readFileSync(path.join(results, r.path, "tables", "checks.csv"), "utf8")).passed; } catch (e) { passed = false; }
    runs.push({ version: r.version, key, path: r.path, passed });
  }
  return { runs, same: new Set(rows.filter((x) => x.kind === "same").map((x) => x.version)) };
}
/** Release runs and same-games lines waiting in open results pull requests (lab/*), not yet merged into main
    (review F1): counted as filed, so a lab run that plans before such a pull request merges doesn't play the same
    version again (Brief 031-2: a run whose checks failed counts as an attempt, not as the version's run).
    refs: git refs of those pull requests' heads. Returns { runs: [{ version, key, path, passed }], same: [versions] }. */
function pending(root, refs, main) {
  const out = { runs: [], same: [] };
  for (const ref of refs || []) {
    let names = [];
    try { names = git(root, ["diff", "--name-only", "--diff-filter=AM", `${main}...${ref}`, "--", "results/"]).split("\n").filter(Boolean); } catch (e) { continue; }
    for (const f of names) {
      if (/\/run\.json$/.test(f)) {
        try {
          const run = JSON.parse(git(root, ["show", `${ref}:${f}`]));
          let passed = false;
          try { passed = checksVerdict(git(root, ["show", `${ref}:${path.dirname(f)}/tables/checks.csv`])).passed; } catch (e) { passed = false; }
          if (run.kind === "release") out.runs.push({ version: run.version, key: (run.extra && run.extra.game_key) || (run.commit ? gameKey(root, run.commit) : null), path: path.dirname(f).replace(/^results\//, ""), pending: true, passed });
        } catch (e) { /* not readable: ignore */ }
      } else if (f === "results/same.csv") {
        try {
          const idx = require("./index.js"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ffsame-"));
          fs.writeFileSync(path.join(tmp, "same.csv"), git(root, ["show", `${ref}:${f}`]));
          for (const r of idx.collect(tmp)) if (r.kind === "same") out.same.push(r.version);
        } catch (e) { /* ignore */ }
      }
    }
  }
  return out;
}
/** The open results pull requests' heads, fetched to refs/labpending/<number>. Returns every such ref in this clone: one
    fetched earlier in the same run stays, though it may have merged since (Brief 070-2). Throws if GitHub can't say. */
function fetchPending(root) {
  const labs = JSON.parse(cp.execFileSync("gh", ["pr", "list", "--repo", process.env.GITHUB_REPOSITORY, "--state", "open", "--limit", "100", "--json", "number,headRefName"], { encoding: "utf8" })).filter((x) => /^lab\//.test(x.headRefName));
  if (labs.length) git(root, ["fetch", "-q", "--filter=blob:none", "origin", ...labs.map((x) => `+refs/pull/${x.number}/head:refs/labpending/${x.number}`)]);
  return pendingRefs(root);
}
const pendingRefs = (root) => git(root, ["for-each-ref", "--format=%(refname)", "refs/labpending/"]).split("\n").filter(Boolean);
/** main's backlog: versions since the baseline with neither a filed release run nor a same line, oldest first.
    `waiting`: what open results pull requests already carry (pending()). Returns { same: [{ version, sha, to }],
    play: { version, build, date, sha, key, attempt } | null, more: bool, broken: [{ version, failed }] }.
    Brief 031-2: only runs whose checks passed count; `broken` lists versions whose runs all failed their checks. */
function backlog(root, results, ref, waiting) {
  const SV = require(path.resolve(root, "tools", "stamp-version.js"));
  const c = SV.countAt(root, ref || "HEAD");
  const f = filed(root, results);
  // Brief 070-2: one already on main (its pull request merged a moment ago) is one attempt, not two.
  if (waiting) { f.runs.push(...waiting.runs.filter((w) => !f.runs.some((r) => r.path === w.path))); for (const v of waiting.same) f.same.add(v); }
  const versions = [], seenV = new Set();
  for (const h of c.history) {
    if (!h.brief || h.bump === "none" || seenV.has(h.game)) continue;
    seenV.add(h.game);
    versions.push(h);
  }
  const good = f.runs.filter((r) => r.passed);
  const tries = (v) => f.runs.filter((r) => r.version === v.game && !r.passed).length;
  const missing = versions.filter((v) => !f.same.has(v.game) && !good.some((r) => r.version === v.game));
  const same = [], broken = [];
  let play = null;
  for (const v of missing) {
    const key = gameKey(root, v.sha);
    const match = !v.rules && !v.brain ? good.find((r) => r.key === key) : null;
    if (match) { same.push({ version: v.game, sha: v.sha, to: match.version, path: match.path }); continue; }
    const n = tries(v);
    if (n >= MAX_ATTEMPTS) { broken.push({ version: v.game, failed: n }); continue; }
    play = { version: v.game, build: v.build, date: v.date, sha: v.sha, key, brief: v.brief, attempt: n + 1 };
    break;
  }
  const more = !!play && missing.indexOf(missing.find((v) => v.game === play.version)) < missing.length - 1;
  return { same, play, more, broken };
}

module.exports = { GAME, SCREEN, SCREEN_DIR, isScreen, KEYED, MAX_ATTEMPTS, classify, docsOnly, gameKey, keyedIds, keyedDiff, decidePr, backlog, filed, pending, fetchPending,
  checksVerdict, commentLines, postedRuns, latestRelease, planKeys, matrixChecks, hashRowProblems, expectedChecks, completeChecks, NO_RESULT };

/** The lab's plan step: what this run plays, written to $GITHUB_OUTPUT.
    pr: { number, main, keysDone: [keys of runs posted on the pull request whose checks passed],
          keysFailed: [keys of runs posted whose checks failed] } or null (a run on main). */
function plan(root, results, pr, waiting) {
  if (pr) {
    const d = decidePr(root, pr.main, "HEAD", (k) => (pr.keysDone || []).includes(k), (k) => (pr.keysFailed || []).includes(k));
    return { release: d.release, why: d.why, key: d.key, sha: git(root, ["rev-parse", "HEAD"]).trim(), same: [], more: false, target: null };
  }
  const b = backlog(root, results, "HEAD", waiting);
  const brokenWhy = b.broken.length ? ` (${b.broken.map((x) => `${x.version} failed its checks ${x.failed} times: left Broken`).join("; ")})` : "";
  const why = b.play ? (b.play.attempt > 1 ? `${b.play.version} has a release run with key ${b.play.key} but its checks failed: re-checking` : `${b.play.version} has no release run yet`)
    : `every version has its release run or a same-games line${brokenWhy}`;
  return { release: !!b.play, why, key: b.play ? b.play.key : "",
    sha: b.play ? b.play.sha : git(root, ["rev-parse", "HEAD"]).trim(), same: b.same, more: b.more, target: b.play };
}
module.exports.plan = plan;

// Only the lab's own comments count (it posts with the workflow's token), so a hand-written line can't fake a pass.
const LAB_BOT = "github-actions[bot]";
/** The lab's comment bodies on a pull request (one JSON string per line from gh, so comments stay apart). */
function prComments(pr) {
  let out = "";
  try { out = cp.execFileSync("gh", ["api", `repos/${process.env.GITHUB_REPOSITORY}/issues/${pr}/comments?per_page=100`, "--paginate", "--jq", `.[] | select(.user.login == "${LAB_BOT}") | .body | @json`], { encoding: "utf8", maxBuffer: 64 << 20 }); } catch (e) { out = ""; }
  return out.split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return ""; } });
}
module.exports.prComments = prComments;
module.exports.LAB_BOT = LAB_BOT;

if (require.main === module) {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] !== undefined && !args[i + 1].startsWith("--") ? args[++i] : true;
  const root = path.join(__dirname, "..", "..");
  if (opt["keyed-same"]) {
    // Brief 057: the screen-only fast check. Every keyed file must have the same git id at --head as at --base.
    if (typeof opt.base !== "string") { console.log("FAIL: no base commit to compare against."); process.exit(1); }
    const changed = keyedDiff(keyedIds(root, opt.base), keyedIds(root, typeof opt.head === "string" ? opt.head : "HEAD"));
    for (const f of changed) console.log(`FAIL: ${f} changed, so this build is not screen-only.`);
    if (changed.length) process.exit(1);
    console.log(`Screen-only build: game files identical to the base (${KEYED.length} files checked); replay run not needed.`);
  } else if (opt.plan) {
    let pr = null;
    if (opt.pr) {
      // The release runs posted on this pull request: each lab comment carries "release-key: <key>" and, since
      // Brief 031-2, "release-checks: passed|failed (...)". Only a key with a passed run counts as done.
      // Brief 038: a passed comment counts only if it was judged against the expected list.
      pr = Object.assign({ number: opt.pr, main: typeof opt.main === "string" ? opt.main : "origin/main" }, planKeys(postedRuns(prComments(opt.pr))));
    }
    // main: release runs already waiting in open results pull requests count as filed (review F1).
    let waiting = null;
    if (!pr) {
      let refs = [];
      try { refs = fetchPending(root); } catch (e) {
        refs = pendingRefs(root);
        console.log(`Could not read the open results pull requests (${e.message.split("\n")[0]}); planning from main${refs.length ? " and the ones read a moment ago" : " alone"}.`);
      }
      waiting = pending(root, refs, "origin/main");
      if (refs.length) console.log(`Waiting in open results pull requests: ${waiting.runs.map((r) => r.version).concat(waiting.same).join(", ") || "no release runs"}`);
    }
    const p = plan(root, path.join(root, "results"), pr, waiting);
    const out = { release: String(p.release), why: p.why, key: p.key, sha: p.sha, same: JSON.stringify(p.same), more: String(p.more),
      target_game: p.target ? p.target.version : "", target_build: p.target ? String(p.target.build) : "", target_date: p.target ? p.target.date : "" };
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(out).map(([k, v]) => `${k}=${v}`).join("\n") + "\n");
    console.log(JSON.stringify(out, null, 1));
  } else if (opt["comment-lines"]) {
    // The lab's release comment (Brief 031-2): the key and the checks verdict, from the gathered checks file.
    // Brief 038: with --expected (the file --expected wrote), judged against the expected list.
    let text = ""; try { text = fs.readFileSync(opt.checks, "utf8"); } catch (e) { text = ""; }
    let exp = null;
    if (typeof opt.expected === "string") { try { exp = fs.readFileSync(opt.expected, "utf8").split("\n").map((l) => l.trim()).filter(Boolean); } catch (e) { exp = []; } }
    const v = exp && !exp.length ? { passed: false, failed: ["the expected release checks could not be worked out"], expected: 0 } : checksVerdict(text, exp);
    console.log(commentLines(opt.key, v, typeof opt.failed === "string" && opt.failed ? opt.failed : null));
  } else if (opt.expected && !opt.checks) {
    // Brief 038: the release checks a run at --at <commit> (default: the working tree) should report, one per line.
    // Brief 062: --matrix-at <commit> reads the matrix rows from that commit's lab.yml (the workflow that ran).
    const list = expectedChecks(root, typeof opt.at === "string" ? opt.at : null, typeof opt["matrix-at"] === "string" ? opt["matrix-at"] : null);
    if (!list) { console.error("No generated test list at that commit (before Brief 031): no expected list."); process.exit(1); }
    console.log(list.join("\n"));
  } else if (opt.complete) {
    // Brief 038: add a no_result line to --checks for each expected check that never reported.
    let text = ""; try { text = fs.readFileSync(opt.checks, "utf8"); } catch (e) { text = ""; }
    let exp = []; try { exp = fs.readFileSync(opt.expected, "utf8").split("\n").map((l) => l.trim()).filter(Boolean); } catch (e) { exp = []; }
    const out = completeChecks(text, exp);
    fs.writeFileSync(opt.checks, out);
    const v = checksVerdict(out, exp.length ? exp : null);
    console.log(`Release checks: ${exp.length} expected, ${v.missing.length} missing before completion.` + (v.extra.length ? ` Not expected: ${v.extra.join(", ")}.` : ""));
  } else if (opt.main) console.log(JSON.stringify(backlog(root, path.resolve(typeof opt.results === "string" ? opt.results : path.join(root, "results"))), null, 1));
  else console.log(JSON.stringify(decidePr(root, opt.base || "origin/main", opt.head || "HEAD", null), null, 1));
}
