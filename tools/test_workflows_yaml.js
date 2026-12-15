#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 044-2: every workflow file must be valid YAML. GitHub silently refuses a file it can't read (no jobs, a
 * failure under the file's path), as brief 044's flag-automerge.yml showed: a plain `run:` value with ": " inside.
 * Parses every .github/workflows/*.yml and *.yaml with js-yaml 4.1.0 (MIT, vendored in tools/vendor with its licence;
 * no network, no packages) and fails naming the file and line.
 * Run: node tools/test_workflows_yaml.js [folder]   (default .github/workflows) */
"use strict";
const fs = require("fs");
const path = require("path");
const yaml = require("./vendor/js-yaml.min.js");

let fails = 0;
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };

/** text → null when it parses as a workflow, else "line L, column C: reason". */
function problem(text) {
  let doc;
  try { doc = yaml.load(text, { json: false }); } catch (e) {
    const m = e.mark || {};
    return `line ${(m.line || 0) + 1}, column ${(m.column || 0) + 1}: ${e.reason || e.message}`;
  }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return "not a mapping of keys";
  if (!("on" in doc)) return "no `on:` (what starts it)";
  if (!doc.jobs || typeof doc.jobs !== "object") return "no `jobs:`";
  return null;
}

// The guard itself: brief 044's broken line must fail, the fixed form must pass.
const head = "name: t\non:\n  pull_request:\njobs:\n  j:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Turn on auto-merge\n";
const broken = head + '        run: gh pr merge "$PR" --auto --squash || echo "::warning::Auto-merge isn\'t available: turn on Settings → General → Allow auto-merge."\n';
const fixed = head + '        run: |\n          gh pr merge "$PR" --auto --squash || echo "::warning::Auto-merge isn\'t available: turn on Settings → General → Allow auto-merge."\n';
const pb = problem(broken);
check("brief 044's plain `run:` with \": \" inside fails, naming line 9", !!pb && /^line 9\b/.test(pb), pb);
check("the same step as a block scalar (`run: |`) passes", problem(fixed) === null, problem(fixed));
check("a file without jobs fails", problem("name: t\non: push\n") !== null);

const dir = path.resolve(process.argv[2] || path.join(__dirname, "..", ".github", "workflows"));
const files = fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).sort();
check(`workflow files found in ${path.relative(process.cwd(), dir) || "."}`, files.length > 0);
/** A workflow's triggers, whatever form `on:` takes (a word, a list or a mapping). */
function triggers(text) {
  let on;
  try { on = (yaml.load(text, { json: false }) || {}).on; } catch (e) { return []; }
  if (typeof on === "string") return [on];
  if (Array.isArray(on)) return on.map(String);
  return on && typeof on === "object" ? Object.keys(on) : [];
}
const TARGET_WHY = "GitHub blocks pull_request_target by default on public repositories since 2 Dec 2026, so the run " +
  "fails at startup (Brief 047-4, found 15 Dec). Use pull_request, and keep its guard on main's copy (ref: main).";
check("a workflow on pull_request_target is caught (the check's own guard)", triggers("on:\n  pull_request_target:\njobs: {}\n").includes("pull_request_target") && triggers("on: [push, pull_request_target]\njobs: {}\n").includes("pull_request_target"));

for (const f of files) {
  const text = fs.readFileSync(path.join(dir, f), "utf8");
  const p = problem(text);
  check(`${f} parses`, p === null, p && `${f}: ${p}`);
  check(`${f} doesn't use pull_request_target (Brief 047-4)`, !triggers(text).includes("pull_request_target"), `${f}: ${TARGET_WHY}`);
}

console.log(fails ? `\n${fails} check(s) failed` : "\nAll workflow files parse, none on pull_request_target");
process.exit(fails ? 1 : 0);
