#!/usr/bin/env node
/* What a lab run on main still has to play, asked when it STARTS (Brief 070-2, F070-1).
   Runs on main wait in line (`queue: max`), sometimes for hours. Meanwhile an earlier run may have played the same job
   orders. Its results reach main through a pull request that takes 20 minutes to hours to merge, so two places are read:
     - main as it is now, not as it was when this run was queued;
     - the results pull requests still open (lab/...): a job order one of them moves out of studies/queue/ has been played.
   The open pull requests are read first and main second: one that merges in between is then seen twice, never missed.
   release_files.js reads the same pull requests (refs/labpending/...) for the release runs they carry.
   remaining(...) is pure (test_queue_now.js).
   CLI (in lab.yml's plan job; leaves the working copy on the branch's newest commit):
     node sims/lab/queue_now.js --event <event> --branch <branch> --before <sha> --sha <sha> --named "<orders>"
   writes orders (what this run plays) and left (everything still queued) to $GITHUB_OUTPUT. */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const RF = require("./release_files.js");

/** o = { event, named, added, queue, taken, exists(f), existed(f) } → the job orders this run plays.
    named: typed by hand; added: what this push adds or changes; queue: studies/queue/ now; taken: played, results on
    their way. A named order that is gone but was there when the run was queued has been played; one that never
    existed is kept, so the planner reports the typing mistake. */
function remaining(o) {
  const named = o.named || [];
  const want = named.length ? named : o.event === "push" ? o.added : o.queue;
  return want.filter((f) => !o.taken.includes(f) && (o.exists(f) || (named.length > 0 && !o.existed(f))));
}
/** The job orders the open results pull requests have already played: the files they take out of studies/queue/. */
function taken(git, refs, main) {
  const out = new Set();
  for (const ref of refs) {
    try { for (const f of git(["diff", "--name-only", "--no-renames", "--diff-filter=D", `${main}...${ref}`, "--", "studies/queue/"]).split("\n").filter(Boolean)) out.add(f); } catch (e) { /* not readable: ignored, as in release_files.js */ }
  }
  return [...out];
}

function main() {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] !== undefined && !args[i + 1].startsWith("--") ? args[++i] : "";
  const root = process.cwd();
  const git = (a) => cp.execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });
  let refs = [];
  try { refs = RF.fetchPending(root); } catch (e) { console.log(`Could not read the open results pull requests (${e.message.split("\n")[0]}): going by main alone.`); }
  git(["fetch", "-q", "--filter=blob:none", "origin", "+refs/heads/main:refs/remotes/origin/main", `+refs/heads/${opt.branch}:refs/remotes/origin/${opt.branch}`]);
  git(["checkout", "-q", "--detach", `origin/${opt.branch}`]);
  const list = (s) => String(s || "").split(/\s+/).filter(Boolean);
  const at = (sha, f) => { try { git(["cat-file", "-e", `${sha}:${f}`]); return true; } catch (e) { return false; } };
  let added = [];
  if (opt.event === "push") try { added = list(git(["diff", "--name-only", "--no-renames", "--diff-filter=AM", opt.before, opt.sha, "--", "studies/queue/*.json"])); } catch (e) { added = []; }
  const dir = path.join(root, "studies", "queue");
  const queue = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => `studies/queue/${f}`) : [];
  const o = { event: opt.event, named: list(opt.named), added, queue, taken: taken(git, refs, "origin/main"), exists: (f) => fs.existsSync(path.join(root, f)), existed: (f) => at(opt.sha, f) };
  const orders = remaining(o), left = queue.filter((f) => !o.taken.includes(f));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `orders=${orders.join(" ")}\nleft=${left.join(" ")}\n`);
  const line = `Job orders to play: ${orders.join(", ") || "none"}.` + (o.taken.length ? ` Already played, results on their way: ${o.taken.join(", ")}.` : "");
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + "\n\n");
  console.log(line);
}
module.exports = { remaining, taken };
if (require.main === module) main();
