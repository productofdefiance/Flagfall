#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 062: the replay hashes in parts. board/tests/regress_engine.js --part K/N hashes only its share of the run
 * list; sims/lab/join_hashes.js puts the parts back together. Checked on a stand-in board whose games end at once (a
 * stub engine and bot, real-looking rule sets and brains), so the run list has the real shape (plain lines, then the
 * 9v9 and 13v13 lines of each later brain) and the test takes seconds, not the hour a real board would:
 *   1. without --part the script prints exactly what the script before Brief 062 printed (kept verbatim in
 *      sims/lab/fixtures/regress_engine_before_062.js), with and without "all";
 *   2. the parts joined equal the whole run, byte for byte, for any part count (more parts than runs included);
 *   3. the cut spreads every kind of line over the parts ("every N-th run" put all the 13v13 lines in two of four);
 *   4. the joiner refuses a part missing, given twice, cut short, from another run, or a file that is no part, and
 *      names the part; the release run's hashes.txt has the layout the unsplit job wrote;
 *   5. a bad --part is refused.
 * Run: node sims/lab/test_hash_parts.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const J = require("./join_hashes.js");

const ROOT = path.join(__dirname, "..", "..");
let fails = 0;
const ok = (c, m, extra) => { console.log(`${c ? "PASS" : "FAIL"}  ${m}`); if (!c) { fails++; if (extra) console.log("      " + String(extra).split("\n").slice(0, 6).join("\n      ")); } };

// ---------- the stand-in board ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ffparts-"));
const board = path.join(tmp, "board");
fs.mkdirSync(path.join(board, "tests"), { recursive: true });
// Rule sets: five plain ones, then three with mounted cards and 9v9/13v13 lineups (like v3.11 onwards).
const LINE9 = ["HM", "HM", "LM", "HR", "LR", "HA", "LA", "LM", "HM"], LINE13 = LINE9.concat(["HR", "LR", "HA", "LA"]);
const plain = (id) => ({ id, switches: {}, cards: { HM: {}, HA: {}, LM: {}, LR: {}, HR: {}, LA: {} } });
const mounted = (id) => Object.assign(plain(id), { cards: { HM: {}, HA: {}, LM: {}, LR: {}, HR: {}, LA: {}, CV: { mounted: true } }, lineups: { 9: LINE9, 13: LINE13 } });
fs.writeFileSync(path.join(board, "data.js"), `module.exports = ${JSON.stringify({
  DEFAULT_RULESET: plain("m3"), PRESETS: ["p1", "p2", "p3", "p4"].map(plain).concat(["q1", "q2", "q3"].map(mounted)) })};\n`);
// Brains: 21 of them, the count the real board has today (period 21 in the "all" list), ending with Brain 11 to 17.
const names = ["standard", "easy", "kitA", "kitA2", "kitC", "kitB", "batchC", "kitD", "brain5", "brain6", "brain7", "brain8", "brain9", "brain10",
  "brain11", "brain12", "brain13", "brain14", "brain15", "brain16", "brain17"];
fs.writeFileSync(path.join(board, "brain.js"), `module.exports = { DEFAULT_BRAINS: ${JSON.stringify(Object.fromEntries(names.map((n) => [n, { name: n }])))} };\n`);
// A game: deploy, then the bot ends its turn until three turns have passed. Everything in the log depends on the
// rule set, the size, the lineup, who starts, the brain and the seeded draws, so every run hashes differently.
fs.writeFileSync(path.join(board, "engine.js"), `
function seededRandom(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296); }
module.exports = {
  seededRandom, foeOf: (t) => (t === "N" ? "S" : "N"), rollWith: (st, rnd) => rnd(),
  newMatch: (rs, o) => ({ phase: "play", turns: 0, log: [[rs.id, o.first, o.size || 0, o.lineups.N.map((l) => l.id + (l.fk ? "*" : "")).join(",")]], actions: [], result: null }),
  act: (st, a) => { st.actions.push(a); if (a.type === "end" && ++st.turns >= 3) { st.phase = "over"; st.result = { how: st.turns % 2 ? "ko" : "tiebreak" }; } return { ok: true }; }
};
`);
fs.writeFileSync(path.join(board, "bot.js"), `
module.exports = {
  deploy: (st, t, B, rnd) => { st.log.push([t, B.name, rnd()]); return []; },
  chooseAction: (st, B, rnd) => ({ action: { type: "end", team: B.name, r: rnd() } })
};
`);
// The script before Brief 062 (the fixture, verbatim after its two header lines) and today's, both beside the stand-in.
const before = fs.readFileSync(path.join(__dirname, "fixtures", "regress_engine_before_062.js"), "utf8").split("\n").slice(2).join("\n");
fs.writeFileSync(path.join(board, "tests", "regress_before.js"), before);
fs.copyFileSync(path.join(ROOT, "board", "tests", "regress_engine.js"), path.join(board, "tests", "regress_engine.js"));

const run = (script, args) => cp.spawnSync("node", [path.join(board, "tests", script), board].concat(args), { encoding: "utf8" });

try {
  // 1. No part: exactly the output before Brief 062.
  const whole = {}, kinds = { plain: ["2"], all: ["2", "all"] };
  for (const [k, args] of Object.entries(kinds)) {
    const old = run("regress_before.js", args), now = run("regress_engine.js", args);
    whole[k] = now.stdout;
    ok(old.status === 0 && now.status === 0 && old.stdout.length > 0 && now.stdout === old.stdout && now.stderr === "",
      `${k}: without --part the output is byte for byte the output before Brief 062 (${now.stdout.split("\n").length - 1} lines, nothing on stderr)`, now.stderr || old.stderr);
  }
  const lines = (t) => t.split("\n").filter(Boolean);
  ok(lines(whole.plain).length === 7 + 2 * 2 * 7 && lines(whole.all).length === 8 * 21 + 3 * 2 * 7, "the stand-in's run lists have the real shape (plain or one line per rule set and brain, then 9v9 and 13v13 for Brain 11 to 17)");
  ok(new Set(lines(whole.all).map((l) => l.split(/\s+/).slice(-2)[0])).size === lines(whole.all).length, "every run hashes differently on the stand-in (a line put in the wrong place would show)");

  // 2. Parts joined = the whole run, byte for byte.
  const parts = {};
  for (const [k, args] of Object.entries(kinds)) for (const n of [1, 2, 3, 4, 7, 500]) {
    const ps = [];
    for (let i = 1; i <= n; i++) {
      const r = run("regress_engine.js", args.concat(["--part", `${i}/${n}`]));
      ps.push({ name: `p${i}`, text: r.stdout, status: r.status, stderr: r.stderr });
    }
    parts[`${k}${n}`] = ps;
    const j = J.join(ps);
    ok(ps.every((p) => p.status === 0 && /^time /.test(p.stderr || "time ")) && j.ok && j.text === whole[k], `${k}: ${n} part${n > 1 ? "s" : ""} joined = the whole run, byte for byte`, j.why);
    // and in any order
    const rev = J.join(ps.slice().reverse());
    if (n > 1) ok(rev.ok && rev.text === whole[k], `${k}: ${n} parts given in reverse order still join to the whole run`);
  }
  const p3 = parts.all3;
  ok(p3.every((p) => J.HEAD.test(lines(p.text)[0])) && p3.every((p) => lines(p.text).slice(1).every((l) => lines(whole.all).includes(l))),
    "each part starts with its \"# part K/N of M runs: …\" line, then lines exactly as in the whole run");

  // 3. The cut spreads every kind of line (each brain; 9v9 and 13v13 of each brain) over the parts.
  const held = (ps) => ps.map((p) => J.HEAD.exec(lines(p.text)[0])[4].trim().split(" ").filter(Boolean).map(Number));
  const kindOf = (label) => label.split(" ").slice(1).join(" ");   // "p2 brain7" → "brain7"; "q1 13v13 brain14" → "13v13 brain14"
  for (const [k, n] of [["all", 3], ["all", 4], ["plain", 3], ["plain", 4]]) {
    const labels = lines(whole[k]).map((l) => l.replace(/\s+[0-9a-f]{16}\s.*$/, "").trim());
    const h = held(parts[`${k}${n}`]), worst = { spread: 0, kind: "" };
    for (const kind of new Set(labels.map(kindOf))) {
      const counts = h.map((ix) => ix.filter((i) => kindOf(labels[i]) === kind).length);
      const spread = Math.max(...counts) - Math.min(...counts);
      if (spread > worst.spread) Object.assign(worst, { spread, kind: `${kind || "plain"}: ${counts.join("/")}` });
    }
    const big = h.map((ix) => ix.filter((i) => / 13v13 /.test(labels[i] + " ")).length);
    ok(worst.spread <= 2 && Math.max(...big) - Math.min(...big) <= 2, `${k}, ${n} parts: every kind of line is spread within 2 between parts (worst ${worst.kind || "none"}; 13v13 lines ${big.join("/")})`);
  }
  {
    // The trap the cut avoids: "every N-th run" on the plain list puts every 13v13 line in half of four parts.
    const labels = lines(whole.plain).map((l) => l.trim().split(/\s+/).slice(0, 3).join(" "));
    const byMod = [0, 1, 2, 3].map((k) => labels.filter((l, i) => i % 4 === k && / 13v13 /.test(l + " ")).length);
    ok(Math.min(...byMod) === 0, `(the trap) every 4th run would give the 13v13 lines ${byMod.join("/")}: two parts none, the cut used here doesn't`);
  }

  // 4. The joiner refuses, naming the part.
  const ps = parts.all3;
  const why = (x) => { const r = J.join(x); return r.ok ? "joined" : r.why; };
  ok(/part 2\/3 is missing/.test(why([ps[0], ps[2]])), `a part missing: "${why([ps[0], ps[2]])}"`);
  ok(/part 3\/3 given twice \(p3, p3b\)/.test(why(ps.concat([{ name: "p3b", text: ps[2].text }]))), `a part given twice: "${why(ps.concat([{ name: "p3b", text: ps[2].text }]))}"`);
  const short = { name: "p2", text: lines(ps[1].text).slice(0, -1).join("\n") + "\n" };
  ok(/part 2\/3 \(p2\) has \d+ of its \d+ lines: cut short/.test(why([ps[0], short, ps[2]])), `a part cut short (timed out): "${why([ps[0], short, ps[2]])}"`);
  ok(/part 1\/2 \(p1\) is from a different run/.test(why([ps[0], parts.all2[0]])), "parts of different runs are refused");
  ok(/p2 is not a part/.test(why([ps[0], { name: "p2", text: "" }, ps[2]])), "a file that is no part (empty: it failed before its first line) is refused");
  ok(!J.join([]).ok, "no parts at all is refused");
  // The command line: refusal on stderr, exit 1, nothing on stdout; a pattern that matched nothing reads as no part finished.
  const d = path.join(tmp, "parts");
  fs.mkdirSync(d);
  ps.forEach((p, i) => fs.writeFileSync(path.join(d, `this-${i + 1}of3.txt`), p.text));
  const cli = (args) => cp.spawnSync("node", [path.join(__dirname, "join_hashes.js")].concat(args), { encoding: "utf8" });
  const good = cli(ps.map((p, i) => path.join(d, `this-${i + 1}of3.txt`)));
  ok(good.status === 0 && good.stdout === whole.all, "join_hashes.js joins the part files to the whole run");
  const miss = cli([path.join(d, "this-1of3.txt"), path.join(d, "this-3of3.txt")]);
  ok(miss.status === 1 && miss.stdout === "" && /part 2\/3 is missing/.test(miss.stderr), `join_hashes.js names the missing part and writes nothing: "${miss.stderr.trim()}"`);
  const none = cli([path.join(d, "earlier-*.txt")]);
  ok(none.status === 1 && /no part finished/.test(none.stderr), "a pattern that matched no file: no part finished");
  // The release run: hashes.txt as the unsplit job wrote it ("Earlier board (<commit>):", lines, "This board:", lines).
  const rd = path.join(tmp, "release");
  fs.mkdirSync(rd);
  fs.writeFileSync(path.join(rd, "hashes-base.txt"), "abc123\n");
  ps.forEach((p, i) => { fs.writeFileSync(path.join(rd, `hashes-earlier-${i + 1}of3.txt`), p.text); fs.writeFileSync(path.join(rd, `hashes-this-${i + 1}of3.txt`), p.text); });
  fs.writeFileSync(path.join(rd, "check-hashes-this-1of3.txt"), "regression hashes part 1/3 (this board)=success\n");
  fs.writeFileSync(path.join(rd, "time-hashes-this-1of3.txt"), "regression hashes part 1/3 (this board): 1 min 2 s\n");
  const rel = J.release(rd);
  ok(rel.ok && rel.text === `Earlier board (abc123):\n${whole.all}This board:\n${whole.all}`, "release: hashes.txt has the unsplit job's layout, byte for byte");
  fs.unlinkSync(path.join(rd, "hashes-this-2of3.txt"));
  const relBad = J.release(rd), relCli = cp.spawnSync("node", [path.join(__dirname, "join_hashes.js"), "--release", rd], { encoding: "utf8" });
  ok(!relBad.ok && /^This board:\nCould not join the replay hashes: part 2\/3 is missing/m.test(relBad.text) && relBad.text.startsWith(`Earlier board (abc123):\n${whole.all}`) && relCli.status === 1 && relCli.stdout === relBad.text,
    "release: a missing part is named in hashes.txt in place of its board's lines, and the exit is 1");
  ok(J.release(path.join(tmp, "nothing-here")).ok && J.release(path.join(tmp, "nothing-here")).text === "", "release: no hash files at all gives an empty hashes.txt, as before");

  // 5. A bad --part is refused.
  for (const bad of ["0/3", "4/3", "3", "a/b"]) {
    const r = run("regress_engine.js", ["2", "--part", bad]);
    ok(r.status === 2 && r.stdout === "" && /--part needs K\/N/.test(r.stderr), `--part ${bad} is refused before any game`);
  }
  const r = run("regress_engine.js", ["2", "--part"]);
  ok(r.status === 2 && r.stdout === "", "--part with nothing after it is refused");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(fails ? `\n${fails} check(s) FAILED` : "\nAll hash-part checks passed.");
process.exit(fails ? 1 : 0);
