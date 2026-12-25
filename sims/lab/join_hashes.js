#!/usr/bin/env node
// Brief 062: puts the parts of a replay-hash run (board/tests/regress_engine.js --part K/N) back into one output,
// in the run list's order, identical byte for byte to the same run made in one go.
// Each part starts with the line regress_engine.js prints for it, "# part K/N of M runs: i j k …" (the indexes of
// the runs it holds, counted from 0 in the run list), then one line per run. The joiner refuses, naming the part:
// a file that is not a part, a part given twice, a part missing, a part cut short (fewer lines than runs: it timed
// out or failed), or parts from different runs (a different N or M). Nothing is written when it refuses.
//   node sims/lab/join_hashes.js <part file> [<part file> …]   joined output on stdout; a refusal on stderr, exit 1
//   node sims/lab/join_hashes.js --release <folder>   the release run's hashes.txt (lab.yml's merge job), from the
//       folder's hashes-base.txt, hashes-earlier-*.txt and hashes-this-*.txt: "Earlier board (<commit>):", its lines,
//       "This board:", its lines, exactly as the unsplit job wrote it. A board that can't be joined gets the refusal in
//       place of its lines, and the exit is 1. No hash files at all (a run without the hash rows): empty, exit 0.
"use strict";
const fs = require("fs"), path = require("path");

const HEAD = /^# part (\d+)\/(\d+) of (\d+) runs:((?: \d+)*)$/;

/** parts: [{ name, text }] → { ok: true, text } or { ok: false, why }. */
function join(parts) {
  if (!parts.length) return { ok: false, why: "no parts given" };
  const seen = new Map();   // K → part
  let N = null, M = null;
  for (const p of parts) {
    const lines = String(p.text).split("\n");
    if (lines[lines.length - 1] === "") lines.pop();
    const h = HEAD.exec(lines[0] || "");
    if (!h) return { ok: false, why: `${p.name} is not a part of a replay-hash run (no "# part K/N" first line): it failed before its first line` };
    const k = +h[1], n = +h[2], m = +h[3], idx = h[4].trim() ? h[4].trim().split(" ").map(Number) : [];
    const label = `part ${k}/${n} (${p.name})`;
    if (N === null) { N = n; M = m; }
    else if (n !== N || m !== M) return { ok: false, why: `${label} is from a different run: ${n} parts of ${m} runs, not ${N} parts of ${M} runs` };
    if (k < 1 || k > n) return { ok: false, why: `${label}: there is no part ${k} of ${n}` };
    if (seen.has(k)) return { ok: false, why: `part ${k}/${n} given twice (${seen.get(k).name}, ${p.name})` };
    const rows = lines.slice(1);
    if (rows.length !== idx.length) return { ok: false, why: `${label} has ${rows.length} of its ${idx.length} lines: cut short (it timed out or failed)` };
    seen.set(k, { name: p.name, idx, rows });
  }
  const missing = [];
  for (let k = 1; k <= N; k++) if (!seen.has(k)) missing.push(`part ${k}/${N}`);
  if (missing.length) return { ok: false, why: `${missing.join(", ")} ${missing.length === 1 ? "is" : "are"} missing (it never wrote its file: timed out, failed or cancelled)` };
  const out = new Array(M).fill(null);
  for (const [k, p] of seen) p.idx.forEach((i, j) => {
    if (!(i >= 0 && i < M) || out[i] !== null) throw new Error(`part ${k}/${N} (${p.name}) holds run ${i} that is out of range or held twice`);
    out[i] = p.rows[j];
  });
  const gaps = out.map((l, i) => (l === null ? i : -1)).filter((i) => i >= 0);
  if (gaps.length) return { ok: false, why: `no part holds run${gaps.length === 1 ? "" : "s"} ${gaps.join(", ")} (of ${M})` };
  return { ok: true, text: out.map((l) => l + "\n").join("") };
}
function joinSafe(parts) { try { return join(parts); } catch (e) { return { ok: false, why: e.message }; } }

/** Part files → { ok, text | why }. Paths that don't exist (an unmatched shell pattern) are left out; with none
    left, no part finished. */
function joinFiles(files) {
  const parts = files.filter((f) => fs.existsSync(f)).map((f) => ({ name: path.basename(f), text: fs.readFileSync(f, "utf8") }));
  if (!parts.length) return { ok: false, why: "no part finished (none wrote its file: they timed out, failed or were cancelled)" };
  return joinSafe(parts);
}
/** The release run's hashes.txt from a folder of part files (see the usage above): { ok, text }. */
function release(dir) {
  const ls = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
  const of = (b) => ls.filter((f) => new RegExp(`^hashes-${b}-\\d+of\\d+\\.txt$`).test(f)).map((f) => path.join(dir, f));
  const earlier = of("earlier"), here = of("this");
  if (!earlier.length && !here.length) return { ok: true, text: "" };
  let base = "unknown"; try { base = fs.readFileSync(path.join(dir, "hashes-base.txt"), "utf8").trim() || base; } catch (e) { /* unknown */ }
  const e = joinFiles(earlier), t = joinFiles(here);
  const body = (r) => (r.ok ? r.text : `Could not join the replay hashes: ${r.why}.\n`);
  return { ok: e.ok && t.ok, text: `Earlier board (${base}):\n${body(e)}This board:\n${body(t)}` };
}

module.exports = { join: joinSafe, joinFiles, release, HEAD };

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === "--release") {
    const r = release(args[1] || ".");
    process.stdout.write(r.text);
    process.exit(r.ok ? 0 : 1);
  }
  const r = joinFiles(args);
  if (!r.ok) { console.error(`Could not join the replay hashes: ${r.why}.`); process.exit(1); }
  process.stdout.write(r.text);
}
