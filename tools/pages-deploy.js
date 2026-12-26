#!/usr/bin/env node
/* Is main's newest publish live yet? (Brief 070)
 *
 * GitHub Pages puts gh-pages on the live site with a deploy of its own ("pages build and deployment"), which needs a
 * machine. A newer push to gh-pages cancels a waiting deploy and sends it to the back of the queue: on 26 Dec that
 * happened four times and a version took 29 minutes to go live. So the status page and the previews hold their push
 * while main's deploy is on its way, and main's release run waits for it before it takes the machines.
 *
 * state(...) is pure (test_pages_deploy.js feeds it made-up cases). It reads two lists: gh-pages' newest commits and the
 * Pages deploys. A deploy "covers" main's publish when it deploys that commit or a later one (gh-pages only grows).
 *   clear        no main publish among the newest commits (it went live long ago)
 *   live         a covering deploy succeeded
 *   waiting      a covering deploy is queued or running, or the newest push is so fresh that GitHub hasn't listed its
 *                deploy yet (LIST_LAG_MS)
 *   ended        every covering deploy failed or was cancelled and none is coming
 *   unknown      GitHub lists no covering deploy at all
 *   unpublished  (only when asked about one commit of main) that commit's version isn't on gh-pages yet
 *
 *   node tools/pages-deploy.js --hold --until <unix seconds>
 *       before a push to gh-pages: waits while the state is `waiting`. Exit 0: push. Exit 3: still waiting at the limit.
 *   node tools/pages-deploy.js --wait-live --sha <main commit> --before <the commit before the push> [--max-minutes 20]
 *       before main's release run: waits until that commit's version (or a newer one) is live. Always exits 0.
 * If GitHub can't say (two failed reads in a row), both go ahead: this guard never stops a publish or a run. */
"use strict";
const cp = require("child_process");

const LIST_LAG_MS = 2 * 60000;
const DEPLOY = "pages build and deployment";
const PUBLISH = /^Publish main at ([0-9a-f]{7,40})\b/;   // play-links.yml's commit message
const PATHS = ["board", "releases", "changelog"];        // what play-links.yml publishes main for

/** commits: gh-pages' newest first [{ sha, message, date }]; runs: [{ name, head_sha, status, conclusion }];
    covers(main commit) → does that publish contain the commit asked about (left out: any main publish will do). */
function state(commits, runs, now, covers) {
  const i = commits.findIndex((c) => PUBLISH.test(c.message));
  if (i < 0) return covers ? "unpublished" : "clear";
  if (covers && !covers(PUBLISH.exec(commits[i].message)[1])) return "unpublished";
  const since = new Set(commits.slice(0, i + 1).map((c) => c.sha));
  const mine = runs.filter((r) => r.name === DEPLOY && since.has(r.head_sha));
  if (mine.some((r) => r.status === "completed" && r.conclusion === "success")) return "live";
  if (mine.some((r) => r.status !== "completed")) return "waiting";
  const tip = commits[0];
  if (!mine.some((r) => r.head_sha === tip.sha) && new Date(now) - new Date(tip.date) < LIST_LAG_MS) return "waiting";
  return mine.length ? "ended" : "unknown";
}

/** Ask until `busy(state)` is false or the limit passes. io = { read() → state (throws if GitHub can't say), now(), sleep(ms) }.
    → { state, late } (late: the limit passed first). */
function poll(io, busy, until, every) {
  let failed = 0;
  for (;;) {
    let s = null;
    try { s = io.read(); failed = 0; } catch (e) { if (++failed >= 2) return { state: "unreadable", late: false }; }
    if (s !== null && !busy(s)) return { state: s, late: false };
    if (io.now() >= until) return { state: s || "unreadable", late: s !== null };
    io.sleep(Math.min(every, Math.max(1000, until - io.now())));
  }
}

const gh = (path) => JSON.parse(cp.execFileSync("gh", ["api", `repos/${process.env.GITHUB_REPOSITORY || "productofdefiance/Flagfall"}/${path}`], { encoding: "utf8", maxBuffer: 64 << 20, timeout: 60000, stdio: ["ignore", "pipe", "pipe"] }));
function readGitHub(covers) {
  // The deploys first: a push that lands between the two reads then shows as a fresh commit with no deploy yet (waiting).
  const runs = gh("actions/runs?branch=gh-pages&per_page=100").workflow_runs;
  const commits = gh("commits?sha=gh-pages&per_page=100").map((c) => ({ sha: c.sha, message: c.commit.message, date: c.commit.committer.date }));
  return state(commits, runs, Date.now(), covers);
}

const git = (args) => cp.execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
/** Does main commit `have` contain `want`? Fetches main once when `have` is newer than this clone. */
function contains(have, want) {
  const known = () => { try { git(["cat-file", "-e", `${have}^{commit}`]); return true; } catch (e) { return false; } };
  if (!known()) { try { git(["fetch", "-q", "--filter=blob:none", "origin", "+refs/heads/main:refs/remotes/origin/main"]); } catch (e) { /* not known, then */ } }
  try { git(["merge-base", "--is-ancestor", want, have]); return true; } catch (e) { return false; }
}
/** Does this push to main get a publish? (A push of job orders only doesn't.) Unsure: yes. */
function publishes(before, sha) {
  try { return git(["diff", "--name-only", before, sha, "--", ...PATHS]).trim() !== ""; } catch (e) { return true; }
}

function main() {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : "true";
  const io = (covers) => ({ read: () => readGitHub(covers), now: () => Date.now(), sleep: (ms) => cp.execFileSync("sleep", [String(ms / 1000)]) });
  if (opt.hold) {
    const r = poll(io(), (s) => s === "waiting", Number(opt.until) * 1000, 15000);
    console.log(r.late ? "Main's new version is still waiting to go live." : `Main's newest publish: ${r.state}. Going ahead.`);
    return r.late ? 3 : 0;
  }
  if (opt["wait-live"]) {
    if (!publishes(opt.before, opt.sha)) { console.log("This push publishes nothing: no wait."); return 0; }
    const start = Date.now(), max = Number(opt["max-minutes"] || 20);
    const r = poll(io((x) => contains(x, opt.sha)), (s) => s === "waiting" || s === "unpublished", start + max * 60000, 20000);
    console.log(`Waited ${((Date.now() - start) / 60000).toFixed(1)} min for this version to go live: ${r.late ? `not yet after ${max} min, playing anyway` : r.state}.`);
    return 0;
  }
  console.log("Usage: --hold --until <unix seconds> | --wait-live --sha <commit> --before <commit>");
  return 1;
}

module.exports = { state, poll, publishes, contains, LIST_LAG_MS };
if (require.main === module) process.exitCode = main();
