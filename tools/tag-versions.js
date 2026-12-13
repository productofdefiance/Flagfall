#!/usr/bin/env node
/* Flagfall Arena — version tags on main (Brief 048).
 *
 * Every game version main has published gets a git tag vX.YY.ZZ on the main commit that first produced it, so a later
 * tool (Flagfall Seasons, replaying an old match on its own version) can fetch the game at a pinned version.
 * The versions and their commits come from tools/stamp-version.js (its --history): this script never counts anything
 * itself. Two releases files added in one commit (031 and 032 did this) put two tags on the same commit.
 *
 * Tags are annotated ("Brief 043 · YY · Build 39"), dated with the commit's own date, so the Tags page reads in merge
 * order even for the ones the first run fills in. Tags never move and are never deleted: a tag that already exists on
 * another commit means the count changed; the script stops, pushes nothing and asks for an ASK row. A tag already on
 * the right commit is left alone, so a second run pushes nothing. The baseline version (releases/BASE.json: v3.20.00) is
 * tagged on the commit BASE.json names, where counting started (the Editor, 13 Dec, F048-1); older versions are not
 * tagged (the history can't name the commit that first produced them).
 *
 * Run by play-links.yml on every publish of main; the first publish after Brief 048 merged is the backfill.
 *   node tools/tag-versions.js                  create and push the missing tags (origin, HEAD's history)
 *   node tools/tag-versions.js --dry-run        print the tags it would create, change nothing
 *   options: --ref <commit> (default HEAD), --remote <name> (default origin), --repo <dir> */
"use strict";
const path = require("path"), cp = require("child_process");
const SV = require("./stamp-version.js");

const git = (repo, args, env) => cp.execFileSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"], env: Object.assign({}, process.env, env || {}) });

/** The tags the count asks for, oldest first: one per game version, on the first commit that produced it.
    history: stamp-version.js count(...).history; base: releases/BASE.json (its version on its commit, F048-1), or null. */
function wanted(history, base) {
  const out = [], seen = new Set();
  if (base && SV.parse(base.game) && base.commit) {
    seen.add(base.game);
    out.push({ tag: base.game, sha: base.commit, brief: null, bump: null, build: base.build == null ? null : base.build, date: base.date || null, baseline: true });
  }
  for (const h of history || []) {
    if (!SV.parse(h.game) || seen.has(h.game)) continue;
    seen.add(h.game);
    out.push({ tag: h.game, sha: h.sha, brief: h.brief, bump: h.bump, build: h.build, date: h.date });
  }
  return out;
}
/** The tag message: what produced the version. */
const message = (w) => `Flagfall: Arena ${w.tag}${w.baseline ? " · baseline (Brief 031)" : w.brief ? ` · Brief ${w.brief} · ${w.bump}` : ""}${w.build != null ? ` · Build ${w.build}` : ""}`;

/** The remote's version tags: { "v4.02.00": "<commit sha>" } (annotated tags read as the commit they point at). */
function remoteTags(repo, remote) {
  const out = {}, lines = git(repo, ["ls-remote", "--tags", remote, "refs/tags/v*"]).split("\n").filter(Boolean);
  for (const l of lines) {
    const [sha, ref] = l.split("\t"), m = /^refs\/tags\/(v[^^]+)(\^\{\})?$/.exec(ref || "");
    if (!m || !SV.parse(m[1])) continue;
    if (m[2] || !(m[1] in out)) out[m[1]] = sha;   // the peeled line (^{}) is the commit; it wins over the tag object
  }
  return out;
}
/** The local tag's commit, or null. */
function localTag(repo, tag) { try { return git(repo, ["rev-parse", "--verify", "-q", `refs/tags/${tag}^{commit}`]).trim(); } catch (e) { return null; } }

/** What to do: { create: [wanted…], have: [tags already right], clash: [{ tag, want, has, where }] }. Pure. */
function plan(want, remote, local) {
  const out = { create: [], have: [], clash: [] };
  for (const w of want) {
    const r = remote[w.tag], l = local ? local(w.tag) : null;
    if (r && r !== w.sha) out.clash.push({ tag: w.tag, want: w.sha, has: r, where: "remote" });
    else if (!r && l && l !== w.sha) out.clash.push({ tag: w.tag, want: w.sha, has: l, where: "local" });
    else if (r) out.have.push(w.tag);
    else out.create.push(w);
  }
  return out;
}

/** Count, compare with the remote, and (unless dryRun) create and push the missing tags in one atomic push.
    Returns the plan; throws on a clash (nothing pushed). */
function run(repo, opts) {
  opts = opts || {};
  const remote = opts.remote || "origin", ref = opts.ref || "HEAD";
  const c = SV.countAt(repo, ref);
  const p = plan(wanted(c.history, SV.readBase(repo)), remoteTags(repo, remote), (t) => localTag(repo, t));
  if (p.clash.length) {
    const lines = p.clash.map((x) => `${x.tag} is on ${x.has.slice(0, 7)} (${x.where}) but the count puts it on ${x.want.slice(0, 7)}`);
    const e = new Error(`a version tag exists on another commit, which means the count changed. Tags never move: nothing was pushed. Raise an ASK.\n  ${lines.join("\n  ")}`);
    e.plan = p; throw e;
  }
  if (opts.dryRun || !p.create.length) return p;
  for (const w of p.create) {
    if (localTag(repo, w.tag)) continue;   // already made here (an earlier push failed): same commit, checked above
    const when = git(repo, ["show", "-s", "--format=%cI", w.sha]).trim();
    git(repo, ["tag", "-a", "-m", message(w), w.tag, w.sha], { GIT_COMMITTER_DATE: when });
  }
  // No --force, ever: a tag that appeared on the remote meanwhile makes the push fail instead of moving it.
  git(repo, ["push", "-q", "--atomic", remote, ...p.create.map((w) => `refs/tags/${w.tag}`)]);
  return p;
}

module.exports = { wanted, message, remoteTags, plan, run };

if (require.main === module) {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true;
  const repo = path.resolve(opt.repo || path.join(__dirname, ".."));
  try {
    const p = run(repo, { remote: typeof opt.remote === "string" ? opt.remote : "origin", ref: typeof opt.ref === "string" ? opt.ref : "HEAD", dryRun: !!opt["dry-run"] });
    const verb = opt["dry-run"] ? "Would tag" : "Tagged";
    for (const w of p.create) console.log(`${verb} ${w.tag} on ${w.sha.slice(0, 7)} (${message(w)})`);
    console.log(`${p.create.length} new version tag${p.create.length === 1 ? "" : "s"}${opt["dry-run"] ? " (dry run: nothing pushed)" : ""}; ${p.have.length} already in place.`);
  } catch (e) {
    console.error(`Version tags: ${e.message}`);
    process.exit(1);
  }
}
