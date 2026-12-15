#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for flags that close themselves (Brief 044): the path guard of .github/workflows/flag-automerge.yml.
   Run: node sims/status/test_flag_guard.js */
"use strict";
const fs = require("fs");
const path = require("path");
const G = require("./flag_guard.js");

let fails = 0;
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };
const R = "productofdefiance/Flagfall";
const pr = (o) => Object.assign({ draft: false, headRepo: R, baseRepo: R, baseRef: "main", headRef: "docs/flag-ruling", autoMerge: false, files: [] }, o);
const f = (filename, status) => ({ filename, status: status || "modified" });

check("a pull request changing only flags/041.md qualifies", G.decide(pr({ files: [f("flags/041.md")] })).action === "enable");
check("FLAGS.md and several flags files together qualify", G.decide(pr({ files: [f("FLAGS.md"), f("flags/041.md"), f("flags/docs-131.md", "added")] })).action === "enable");
check("one also changing CLAUDE.md doesn't", G.decide(pr({ files: [f("flags/041.md"), f("CLAUDE.md")] })).action === "skip");
check("a Draft doesn't (and is never touched, even with auto-merge on)", G.decide(pr({ draft: true, files: [f("flags/041.md")] })).action === "skip" && G.decide(pr({ draft: true, autoMerge: true, files: [f("CLAUDE.md")] })).action === "skip");
check("a branch from a fork doesn't", G.decide(pr({ headRepo: "someone/Flagfall", files: [f("flags/041.md")] })).action === "skip");
check("a pull request into another branch doesn't", G.decide(pr({ baseRef: "status", files: [f("flags/041.md")] })).action === "skip");
check("a lab results branch is never touched", G.decide(pr({ headRef: "lab/20261212-0101-5", autoMerge: true, files: [f("results/index.csv")] })).action === "skip");
check("a flags file deleted or renamed doesn't qualify", G.decide(pr({ files: [f("flags/041.md", "removed")] })).action === "skip" && G.decide(pr({ files: [f("flags/042.md", "renamed")] })).action === "skip");
check("only flags/<name>.md: a deeper path, another extension or a look-alike doesn't", ["flags/old/041.md", "flags/041.txt", "briefs/flags/041.md", "FLAGS.md.bak", "notflags/041.md"].every((x) => G.decide(pr({ files: [f(x)] })).action === "skip"));
check("no files: no auto-merge", G.decide(pr({ files: [] })).action === "skip");
check("a flag-only pull request that later gains another file has its auto-merge turned off", G.decide(pr({ autoMerge: true, files: [f("flags/041.md"), f("board/engine.js")] })).action === "disable");

// The workflow itself: auto-merge only (never a direct merge), the lab's method and key, the guard, no Draft.
const wf = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "flag-automerge.yml"), "utf8");
check("the workflow runs on opened, synchronize, reopened and ready_for_review into main (pull_request, Brief 047-4)", /\non:[\s\S]*?\n  pull_request:\s*\n\s*types: \[opened, synchronize, reopened, ready_for_review\]\s*\n\s*branches: \[main\]/.test(wf));
check("the workflow turns on auto-merge with the lab's method (squash) and never merges directly", /gh pr merge "\$PR" --repo "\$GITHUB_REPOSITORY" --auto --squash/.test(wf) && !/gh pr merge(?![^\n]*--(auto|disable-auto))/.test(wf) && !/--admin/.test(wf));
check("the workflow uses the lab's key where it has one", /GH_TOKEN: \$\{\{ secrets\.LAB_TOKEN \|\| github\.token \}\}/.test(wf));
check("the workflow doesn't use pull_request_target: GitHub blocks it by default on public repositories since 2 Dec 2026, so every run failed at startup (Brief 047-4)", !/^  pull_request_target:/m.test(wf));
check("the workflow skips a Draft and a fork before anything runs", /github\.event\.pull_request\.draft == false/.test(wf) && /head\.repo\.full_name == github\.repository/.test(wf));
check("the workflow runs main's guard, never the pull request's own copy", /ref: main/.test(wf) && /node sims\/status\/flag_guard\.js/.test(wf));

console.log(fails ? `\n${fails} check(s) failed` : "\nAll flag guard checks passed");
process.exit(fails ? 1 : 0);
