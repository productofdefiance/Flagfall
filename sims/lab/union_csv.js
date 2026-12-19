#!/usr/bin/env node
/* Brief 061: merge the two sides of a conflict in an append-only results table (results/same.csv, results/nightly.csv),
   for the results refresh (refresh.sh). Both sides only ever add rows, so the answer is every row from both:
   - the header once (main's columns, then any column only the branch has);
   - one row per `id`; when both sides carry the same id, main's row is kept;
   - newest first by `date`, then by `finished` (the order index.js and addLine() write).
   A side that is missing (the file deleted on one side) is not an append-only conflict: the script refuses (exit 2)
   and the refresh leaves the pull request for a person.
     node sims/lab/union_csv.js --main <main's copy> --branch <the branch's copy> --out <file>
   In refresh.sh the copies are git's conflict stages: :3: is main (theirs, merged in), :2: the lab branch (ours). */
"use strict";
const fs = require("fs");
const { parseCsv, cell } = require("./index.js");

function rowsOf(text) {
  const [head, ...rest] = parseCsv(String(text || ""));
  if (!head || !head.length || !head[0]) return { head: [], rows: [] };
  return { head, rows: rest.filter((r) => r.length > 1 || (r.length === 1 && r[0] !== "")).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] || ""]))) };
}

/** mainText, branchText: the two copies' text. → the merged file's text. */
function union(mainText, branchText) {
  const m = rowsOf(mainText), b = rowsOf(branchText);
  const cols = m.head.concat(b.head.filter((h) => !m.head.includes(h)));
  if (!cols.length) return "";
  const seen = new Set(), out = [];
  for (const r of m.rows.concat(b.rows)) {   // main's first, so a shared id keeps main's row
    const key = r.id !== undefined && r.id !== "" ? r.id : JSON.stringify(r);
    if (seen.has(key)) continue;
    seen.add(key); out.push(r);
  }
  out.sort((x, y) => String(y.date || "").localeCompare(String(x.date || "")) || String(y.finished || "").localeCompare(String(x.finished || "")));
  return cols.join(",") + "\n" + out.map((r) => cols.map((c) => cell(r[c])).join(",")).join("\n") + (out.length ? "\n" : "");
}

function main() {
  const a = process.argv.slice(2), opt = {};
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) opt[a[i].slice(2)] = a[++i];
  if (!opt.main || !opt.branch || !opt.out) { console.error("usage: union_csv.js --main <file> --branch <file> --out <file>"); process.exit(1); }
  for (const f of [opt.main, opt.branch]) if (!fs.existsSync(f) || !fs.statSync(f).size) { console.error(`union_csv: ${f} is missing or empty: not an append-only conflict`); process.exit(2); }
  const text = union(fs.readFileSync(opt.main, "utf8"), fs.readFileSync(opt.branch, "utf8"));
  fs.writeFileSync(opt.out, text);
  console.log(`union_csv: ${opt.out}: ${Math.max(0, text.split("\n").filter(Boolean).length - 1)} rows`);
}

module.exports = { union, rowsOf };
if (require.main === module) main();
