#!/usr/bin/env node
// @test job=board quick=yes release=no night=no browser
// Brief 063: every file the published page loads names the publish it belongs to (tools/file-keys.js), so a phone can
// never run a new index.html with an old engine.js from its cache. On a temp copy of board/ (as play-links publishes
// it, without tests/), after the tool runs with a key:
// (a) every local <script src> and <link href> in index.html carries ?v=<key>;
// (b) the worker's address and every importScripts name carry it;
// (c) a second run changes nothing (and a new key replaces the old one, never a second ?v=);
// (d) every .js file index.html, the worker or importScripts loads today is keyed, and any `new Worker(`,
//     `importScripts(` or local <script src=> / <link href=> anywhere in the board (outside tests/) that the tool does
//     not rewrite fails, naming its file and line; the tool refuses a folder where a place it rewrites is missing;
// (e) the published page still starts: served over HTTP, the Home screen draws and a bot turn of a 5v5 game completes
//     through the worker, and every local script the browser asks for carries the key.
// Also: board/ in the repository keeps plain names, and play-links.yml runs the tool for main and for previews.
// node tools/test_file_keys.js   (part (e) needs Playwright with Chromium, as the board's browser tests do)
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), BOARD = path.join(ROOT, "board");
const FK = require("./file-keys.js");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const KEY = "0123456789ab", KEY2 = "fedcba987654";

/** A published copy of board/ (no tests/), as play-links.yml makes it. */
function publishCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ff-filekeys-"));
  fs.cpSync(BOARD, dir, { recursive: true, filter: (src) => path.relative(BOARD, src).split(path.sep)[0] !== "tests" });
  return dir;
}
/** Every file of a folder (relative paths), outside tests/. */
function files(dir, sub = "") {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, sub), { withFileTypes: true })) {
    const rel = path.posix.join(sub, e.name);
    if (e.isDirectory()) { if (!(sub === "" && e.name === "tests")) out.push(...files(dir, rel)); } else out.push(rel);
  }
  return out.sort();
}
const snapshot = (dir) => Object.fromEntries(files(dir).map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")]));
const keyed = (u, key) => new RegExp(`\\?v=${key}$`).test(u) && (u.match(/[?&]v=/g) || []).length === 1;

/** What a folder loads, read from the files themselves (not from the tool): { html: [{ kind, url, line }], worker: [...], imports: [...] }. */
function loadsOf(dir) {
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8").split("\n"), out = { html: [], worker: [], imports: [] };
  html.forEach((l, i) => {
    for (const m of l.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']([^"']*)["']/gi)) out.html.push({ kind: "script", url: m[1], line: i + 1 });
    for (const m of l.matchAll(/<link\b[^>]*\shref\s*=\s*["']([^"']*)["']/gi)) out.html.push({ kind: "link", url: m[1], line: i + 1 });
  });
  const bt = fs.readFileSync(path.join(dir, "app/botturn.js"), "utf8").match(/\burl:\s*"([^"]*)"/);
  if (bt) out.worker.push({ url: bt[1] });
  const bw = fs.readFileSync(path.join(dir, "botworker.js"), "utf8");
  for (const m of bw.matchAll(/\bimportScripts\s*\(([^)]*)\)/g)) for (const s of m[1].matchAll(/["']([^"']+)["']/g)) out.imports.push({ url: s[1] });
  return out;
}

// ---- the repository copy keeps plain names, and the workflow runs the tool ----
const plain = loadsOf(BOARD);
ok([...plain.html, ...plain.worker, ...plain.imports].every((x) => !/[?&]v=/.test(x.url)), "board/ in the repository keeps plain file names (no ?v=)");
const wf = fs.readFileSync(path.join(ROOT, ".github/workflows/play-links.yml"), "utf8");
ok(/node tools\/file-keys\.js site "\$\{GITHUB_SHA::12\}"/.test(wf), "play-links.yml keys main's copy (site/) with its commit's 12-character SHA");
ok(/node "\$fk" "site\/pr\/\$PR" "\$\{HEAD_SHA::12\}"/.test(wf) && /fk=tools\/file-keys\.js;/.test(wf) && /HEAD_SHA:\s*\$\{\{\s*github\.event\.pull_request\.head\.sha\s*\}\}/.test(wf), "play-links.yml keys a preview (site/pr/$PR/) with the pull request's head commit");

// ---- (a), (b) ----
const pub = publishCopy();
const r = FK.apply(pub, KEY);
const after = loadsOf(pub);
const localHtml = after.html.filter((x) => FK.isLocal(x.url));
ok(localHtml.filter((x) => x.kind === "script").length >= 20, `(a) index.html loads its scripts locally (${localHtml.length} local tags)`);
for (const x of localHtml) ok(keyed(x.url, KEY), `(a) index.html line ${x.line}: <${x.kind}> ${x.url} carries ?v=${KEY} once`);
ok(after.html.filter((x) => !FK.isLocal(x.url)).every((x) => !/[?&]v=/.test(x.url)), "(a) addresses on other sites (the fonts) are left alone");
ok(after.worker.length === 1 && keyed(after.worker[0].url, KEY), `(b) the worker's address carries the key (${after.worker.map((x) => x.url)})`);
ok(after.imports.length >= 3 && after.imports.every((x) => keyed(x.url, KEY)), `(b) every importScripts name carries the key (${after.imports.map((x) => x.url).join(", ")})`);
const V = fs.readFileSync(path.join(pub, "version.js"), "utf8");
ok(new RegExp(`date: null, files: "${KEY}", preview: null`).test(V), "version.js carries files: \"<key>\" beside game, build and date");
const Vm = {}; new Function("module", V)(Vm);
ok(Vm.exports && Vm.exports.files === KEY && Vm.exports.line(null) === require(path.join(BOARD, "version.js")).line(null), "the published version.js still loads, and its version line reads as before");

// ---- (c) ----
const once = snapshot(pub);
FK.apply(pub, KEY);
const twice = snapshot(pub);
ok(Object.keys(once).every((f) => once[f] === twice[f]), "(c) a second run with the same key changes nothing");
FK.apply(pub, KEY2);
const re = loadsOf(pub);
ok([...re.html.filter((x) => FK.isLocal(x.url)), ...re.worker, ...re.imports].every((x) => keyed(x.url, KEY2)) && !snapshot(pub)["version.js"].includes(KEY), "(c) a new key replaces the old one (never a second ?v=)");
FK.apply(pub, KEY);

// ---- (d) every file loaded today is keyed ----
const today = new Set([...plain.html.filter((x) => FK.isLocal(x.url)).map((x) => x.url), ...plain.worker.map((x) => x.url), ...plain.imports.map((x) => x.url)]);
ok(today.has("engine.js") && today.has("botworker.js") && today.has("app/main.js"), `(d) what the board loads today was read (${today.size} addresses)`);
const keyedNow = new Set([...after.html, ...after.worker, ...after.imports].map((x) => x.url).filter((u) => keyed(u, KEY)).map((u) => u.split("?")[0]));
for (const u of today) ok(keyedNow.has(u), `(d) ${u}, loaded today, is keyed`);
for (const f of files(BOARD).filter((f) => f.endsWith(".js"))) {
  const loaded = today.has(f);
  if (loaded) ok(r.loads.includes(f), `(d) ${f} is among the files the tool keys`);
}
// Any other way of loading a file, anywhere in the board, that the tool does not rewrite.
const stray = [];
for (const f of files(pub)) {
  if (!/\.(js|html?)$/.test(f)) continue;
  fs.readFileSync(path.join(pub, f), "utf8").split("\n").forEach((l, i) => {
    const at = `${f}:${i + 1}`;
    if (/\bnew\s+Worker\s*\(/.test(l) && !FK.WORKERS.some((w) => w.file === f && l.includes(w.call))) stray.push(`${at} opens a Web Worker the tool does not key`);
    for (const m of l.matchAll(/\bimportScripts\s*\(([^)]*)\)/g)) {
      if (!FK.IMPORTERS.includes(f)) stray.push(`${at} calls importScripts in a file the tool does not rewrite`);
      for (const s of m[1].matchAll(/["']([^"']+)["']/g)) if (FK.isLocal(s[1]) && !keyed(s[1], KEY)) stray.push(`${at} importScripts("${s[1]}") is not keyed`);
    }
    for (const m of l.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']([^"']*)["']|<link\b[^>]*\shref\s*=\s*["']([^"']*)["']/gi)) {
      const u = m[1] || m[2];
      if (FK.isLocal(u) && !keyed(u, KEY)) stray.push(`${at} loads ${u} without the key`);
    }
  });
}
ok(!stray.length, `(d) nothing in the board loads a file the tool misses: ${stray.join("; ")}`);
// The scan itself catches a file loaded in a new way (a fixture, so the guard is known to bite).
{
  const fx = publishCopy();
  fs.writeFileSync(path.join(fx, "app/extra.js"), 'const w2 = new Worker("other.js");\nimportScripts("x.js");\n');
  fs.appendFileSync(path.join(fx, "app/core.js"), '\nconst t = "<script src=\\"late.js\\"></script>";\n');
  FK.apply(fx, KEY);
  const hits = [];
  for (const f of ["app/extra.js", "app/core.js"]) fs.readFileSync(path.join(fx, f), "utf8").split("\n").forEach((l, i) => {
    if (/\bnew\s+Worker\s*\(/.test(l) && !FK.WORKERS.some((w) => w.file === f && l.includes(w.call))) hits.push(`${f}:${i + 1}`);
    if (/\bimportScripts\s*\(/.test(l) && !FK.IMPORTERS.includes(f)) hits.push(`${f}:${i + 1}`);
    for (const m of l.matchAll(/<script\b[^>]*\ssrc\s*=\s*\\?["']([^"'\\]*)/gi)) if (FK.isLocal(m[1]) && !keyed(m[1], KEY)) hits.push(`${f}:${i + 1}`);
  });
  ok(hits.length === 3, `(d) the scan names a worker, an importScripts and a <script src> added elsewhere (${hits.join(", ")})`);
  fs.rmSync(fx, { recursive: true, force: true });
}
// The tool refuses, naming the file, when a place it rewrites is missing.
const refusal = (edit, want) => {
  const fx = publishCopy();
  edit(fx);
  const run = cp.spawnSync("node", [path.join(__dirname, "file-keys.js"), fx, KEY], { encoding: "utf8" });
  fs.rmSync(fx, { recursive: true, force: true });
  return run.status === 1 && run.stderr.trim().split("\n").length === 1 && run.stderr.includes(want);
};
const sub = (f, a, b) => (fx) => { const p = path.join(fx, f); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(a, b)); };
ok(refusal(sub("app/botturn.js", 'url: "botworker.js"', 'url: "thinker.js"'), "app/botturn.js"), "(d) refuses when the worker's address is not found (renamed worker)");
ok(refusal(sub("botworker.js", /importScripts\(/, "loadScripts("), "botworker.js"), "(d) refuses when botworker.js has no importScripts");
ok(refusal((fx) => fs.rmSync(path.join(fx, "engine.js")), "engine.js"), "(d) refuses when a file the page loads is not in the folder");
ok(refusal(sub("version.js", /date: null/, "when: null"), "version.js"), "(d) refuses when version.js has no date to put files beside");
ok(refusal(() => {}, "") === false && cp.spawnSync("node", [path.join(__dirname, "file-keys.js"), pub, "abc"]).status === 1, "a key that isn't 12 hex characters is refused; a good folder is not");

// ---- (e) the published page still starts ----
(async () => {
  let chromium;
  try { ({ chromium } = require("playwright")); } catch (e) { ok(false, "(e) needs Playwright with Chromium"); return; }
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css" };
  const asked = [];
  const server = http.createServer((req, res) => {
    asked.push(req.url);
    const f = path.join(pub, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(pub) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const body = fs.readFileSync(f); res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Content-Length": body.length, "Cache-Control": "no-store" }); res.end(body);
  });
  await new Promise((go) => server.listen(0, "127.0.0.1", go));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:\/\/fonts\./, (rt) => rt.abort());
    await page.goto(base + "index.html?shots=1");
    await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'), null, { timeout: 30000 });
    const home = await page.evaluate(() => ({ files: window.GGVersion && window.GGVersion.files, newGame: !!document.querySelector('[data-act="new"]').offsetParent }));
    ok(home.newGame && home.files === KEY, `(e) the Home screen draws, and the page knows its key (${JSON.stringify(home)})`);
    // A 5v5 bot match: wait for the first bot turn to end, played through the worker.
    const W = require(path.join(pub, "watch.js"));
    const spec = { seed: "FK63-0001", v: null, rules: "v3.4", format: "blitz5", n: "brain5", s: "brain5", mixN: "mixed", mixS: "light", first: "coin" };
    await page.goto(base + "index.html" + W.toQuery(spec) + "&fast=1&shots=1");
    await page.waitForFunction(() => window.GGWatchState && window.GGWatchState().actions.some((a) => a.type === "end") && window.GGBotPath().worker > 0, null, { timeout: 120000, polling: 100 });
    const p = await page.evaluate(() => window.GGBotPath());
    ok(p.worker > 0 && p.direct === 0 && !p.broken, `(e) a bot turn completed in a 5v5 game, every action through the worker (${JSON.stringify({ w: p.worker, d: p.direct, broken: p.broken })})`);
    ok(!errors.length, `(e) no page errors (${errors.join("; ")})`);
    const js = asked.filter((u) => /\.js(\?|$)/.test(u));
    ok(js.some((u) => u.startsWith("/botworker.js?")) && js.some((u) => u.startsWith("/engine.js?")), `(e) the browser fetched the page's scripts and the worker's (${js.length} requests)`);
    ok(js.every((u) => keyed(u, KEY)), `(e) every script the browser asked for carries the key: ${js.filter((u) => !keyed(u, KEY)).join(", ")}`);
  } finally { await browser.close(); server.close(); }
})().catch((e) => { fails++; console.log("FAIL:", e.message); }).finally(() => {
  fs.rmSync(pub, { recursive: true, force: true });
  console.log(`${n - fails}/${n} checks passed${fails ? `, ${fails} FAILED` : ""}`);
  process.exit(fails ? 1 : 0);
});
