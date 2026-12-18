#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=yes
/* Brief 057 (F052-2): the game files load only game files.
 * A build counts as screen-only when no file in GAME (sims/lab/release_files.js) changed; its checks then skip the replay
 * run, since identical game files play identical games. That holds only while the game files load nothing else. This test
 * reads every file in GAME and fails if one loads a file outside the list, naming both:
 *   - require("…"): a relative path must resolve to a GAME file; any other require (a Node module, or a name worked out
 *     at run time) fails, since its target can't be checked.
 *   - the browser globals each file reads when not under Node (root.GGFields and the like, also through window., self.,
 *     globalThis., global. or a bare GGName): each must be in GLOBALS below and map to a GAME file. A global the map
 *     doesn't know fails too, so a new dependency can't slip past either way.
 *   - importScripts(…) and import: a game file never needs them; either fails.
 * It also tries the scan on planted copies (each must fail) and checks that every map entry's file defines its global.
 *   node sims/lab/test_game_files.js                  the test
 *   node sims/lab/test_game_files.js --board <dir>    scan one board folder only (exit 1 on a problem) */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const R = require("./release_files.js");

const ROOT = path.join(__dirname, "..", "..");
// Every global the board's files define, and the file that defines it (paths from the repository's top).
const GLOBALS = {
  GGEngine: "board/engine.js", GGBot: "board/bot.js", GGBrain: "board/brain.js", GGData: "board/data.js",
  GGFields: "board/fields.js", GGWatch: "board/watch.js", GGSquad: "board/squad.js",
  GGUi: "board/ui.js", GGSkin: "board/skin.js", GGFx: "board/fx.js", GGVersion: "board/version.js",
  GGAbilities: "board/abilities.js", GGLessons: "board/primer/lessons.js", GGPrimer: "board/primer/primer.js",
};

/** The problems in a board folder's game files: [{ file, msg }]. boardDir holds the files of GAME without "board/". */
function scan(boardDir, game) {
  game = game || R.GAME;
  const out = [];
  for (const g of game) {
    const full = path.join(boardDir, path.relative("board", g));
    if (!fs.existsSync(full)) { out.push({ file: g, msg: `${g} is in GAME but missing` }); continue; }
    const text = fs.readFileSync(full, "utf8");
    // require: a string literal resolving to a GAME file, nothing else.
    for (const m of text.matchAll(/\brequire\s*\(\s*([^)]*)\)/g)) {
      const arg = m[1].trim(), lit = /^(["'`])([^"'`$]*)\1$/.exec(arg);
      if (!lit) { out.push({ file: g, msg: `${g} loads require(${arg}), a name worked out at run time that can't be checked` }); continue; }
      const t = lit[2];
      if (!/^\.\.?\//.test(t)) { out.push({ file: g, msg: `${g} loads "${t}", which is not a game file` }); continue; }
      let to = path.posix.normalize(path.posix.join(path.posix.dirname(g), t));
      if (!/\.js$/.test(to)) to += ".js";
      if (!game.includes(to)) out.push({ file: g, msg: `${g} loads ${to}, which is not in GAME` });
    }
    // Globals: root.X / window.X / self.X / globalThis.X / global.X, and any bare GGName.
    const names = new Set();
    for (const m of text.matchAll(/\b(?:root|window|self|globalThis|global)\s*\.\s*([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
    for (const m of text.matchAll(/\bGG[A-Z][\w$]*/g)) names.add(m[0]);
    for (const n of names) {
      const to = GLOBALS[n];
      if (!to) out.push({ file: g, msg: `${g} reads the global ${n}, which the map doesn't know (add it to GLOBALS in sims/lab/test_game_files.js with its file)` });
      else if (!game.includes(to)) out.push({ file: g, msg: `${g} reads the global ${n}, which is ${to}, not in GAME` });
    }
    if (/\bimportScripts\s*\(/.test(text)) out.push({ file: g, msg: `${g} calls importScripts, which loads files the list can't see` });
    if (/^\s*import\b|\bimport\s*\(/m.test(text)) out.push({ file: g, msg: `${g} uses import, which loads files the list can't see` });
  }
  return out;
}

module.exports = { GLOBALS, scan };

if (require.main === module) {
  const args = process.argv.slice(2), bi = args.indexOf("--board");
  if (bi >= 0) {
    const probs = scan(path.resolve(args[bi + 1]));
    for (const p of probs) console.log(`FAIL: ${p.msg}`);
    console.log(probs.length ? `${probs.length} problem(s).` : `Game files load only game files (${R.GAME.length} files).`);
    process.exit(probs.length ? 1 : 0);
  }
  let fails = 0;
  const ok = (c, m) => { console.log(`${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };

  // 1. The real board.
  const real = scan(path.join(ROOT, "board"));
  for (const p of real) console.log(`  ${p.msg}`);
  ok(real.length === 0, `the board's ${R.GAME.length} game files load only game files`);

  // 2. The map is right: each entry's file exists and defines its global.
  for (const [n, f] of Object.entries(GLOBALS)) {
    const t = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8") : "";
    ok(new RegExp(`root\\.${n}\\s*=`).test(t), `map: ${n} is defined by ${f}`);
  }
  for (const g of R.GAME) ok(Object.values(GLOBALS).includes(g), `map: game file ${g} has its global in the map`);

  // 3. Planted cases: a copy of the game files with one line added to engine.js; each must be caught, naming both files.
  const plant = (line) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ffgame-"));
    for (const g of R.GAME) fs.copyFileSync(path.join(ROOT, g), path.join(dir, path.relative("board", g)));
    const e = path.join(dir, "engine.js");
    fs.writeFileSync(e, fs.readFileSync(e, "utf8").replace("(function (root) {", `(function (root) {\n  ${line}`));
    try { return scan(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  };
  const cases = [
    ['const A = require("./abilities.js");', /board\/engine\.js loads board\/abilities\.js, which is not in GAME/, "a require of a board file outside GAME"],
    ['const H = require("./app/core");', /board\/engine\.js loads board\/app\/core\.js, which is not in GAME/, "a require of a screen file (no .js)"],
    ['const U = root.GGUi;', /board\/engine\.js reads the global GGUi, which is board\/ui\.js, not in GAME/, "a known screen global"],
    ['const M = root.GGMystery;', /board\/engine\.js reads the global GGMystery, which the map doesn't know/, "a global the map doesn't know"],
    ['const W = window.Something;', /reads the global Something, which the map doesn't know/, "a global read through window."],
    ['const F = require("fs");', /board\/engine\.js loads "fs", which is not a game file/, "a Node module"],
    ['const X = require(name);', /require\(name\), a name worked out at run time/, "a require of a name worked out at run time"],
    ['importScripts("ui.js");', /calls importScripts/, "importScripts"],
  ];
  for (const [line, want, what] of cases) {
    const probs = plant(line);
    ok(probs.some((p) => want.test(p.msg)), `planted: ${what} is caught (${probs.map((p) => p.msg).join("; ") || "nothing found"})`);
  }
  // The planted copy with no added line is clean (the copy itself isn't what fails).
  ok(plant("").length === 0, "planted: an unchanged copy passes");

  // 4. The screen-only fast check's comparison (release_files.js keyedDiff): same ids or both absent pass; any other
  //    difference names the file.
  const ids = R.keyedIds(ROOT, "HEAD");
  ok(R.KEYED.every((f) => typeof ids[f] === "string") && R.keyedDiff(ids, ids).length === 0, "keyed: a commit against itself has no keyed change");
  const moved = Object.assign({}, ids, { "board/engine.js": "0".repeat(40) });
  ok(JSON.stringify(R.keyedDiff(ids, moved)) === JSON.stringify(["board/engine.js"]), "keyed: a changed game file is named");
  const gone = Object.assign({}, ids, { "sims/lab/plan.js": "-" }), gone2 = Object.assign({}, ids, { "sims/lab/plan.js": undefined });
  ok(JSON.stringify(R.keyedDiff(ids, gone)) === JSON.stringify(["sims/lab/plan.js"]) && R.keyedDiff(gone, gone2).length === 0, "keyed: a removed file counts as changed; absent on both sides does not");

  console.log(fails ? `\n${fails} check(s) FAILED` : "\nGame files load only game files.");
  process.exit(fails ? 1 : 0);
}
