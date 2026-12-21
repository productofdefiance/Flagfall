#!/usr/bin/env node
/* Flagfall Arena — every published file names the publish it belongs to (Brief 063).
 *
 * On 20 Dec Safari kept an old rules file (engine.js) while taking a new index.html, and refused a legal Breakaway
 * until a reload. The page loads its files by plain name, so a browser may mix files from two publishes. This tool
 * rewrites a PUBLISHED copy of the board (never board/ in the repository) so every local file the page loads carries
 * one key per publish: `engine.js?v=<key>`. A new key is a new address, so the browser has to fetch the new file.
 *
 * The key is the short SHA (12 characters) of the commit being published: main's commit at the root, the pull
 * request's head commit on a preview. play-links.yml runs it right after copying the board.
 *
 *   node tools/file-keys.js <published folder> <key>
 *
 * What it rewrites, in that folder only:
 *   - index.html: every <script src="X"> and <link href="X"> whose X is local (no scheme, no //);
 *   - app/botturn.js: the worker's address (`url: "botworker.js"`, which `new Worker(Think.url)` opens);
 *   - botworker.js: every name in importScripts(...);
 *   - version.js: `files: "<key>"` beside game, build and date (not shown on screen yet).
 * It refuses (exit 1, one line naming the file) when any of these places is missing, or a file it keys isn't in the
 * folder, so a renamed file can't silently drop out. Running it again replaces the key; it never adds a second ?v=. */
"use strict";
const fs = require("fs"), path = require("path");

const KEY_RE = /^[0-9a-f]{12}$/;
/** Where a Web Worker is opened, and the literal that holds its address (test_file_keys.js checks there are no others). */
const WORKERS = [{ file: "app/botturn.js", call: "new Worker(Think.url)", url: /(\burl:\s*")(botworker\.js)((?:\?v=[^"]*)?)(")/ }];
/** Files whose importScripts(...) names are keyed. */
const IMPORTERS = ["botworker.js"];

class Refusal extends Error {}
const refuse = (file, why) => { throw new Refusal(`${file}: ${why}`); };

/** True for an address in the same folder tree (no scheme like https: or data:, no //host, no #fragment alone). */
function isLocal(u) { return !!u && !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//") && !u.startsWith("#"); }
/** X, X?v=old → X?v=key (a query X already had is kept). */
function withKey(u, key) {
  const [p, q] = u.split("#")[0].split("?");
  const rest = (q || "").split("&").filter((kv) => kv && !/^v=/.test(kv));
  return `${p}?${rest.concat(`v=${key}`).join("&")}`;
}
const bare = (u) => u.split("#")[0].split("?")[0];

/** Rewrite a folder; returns { sites: [{ file, line, from, to }], loads: [local paths keyed] }. Throws Refusal. */
function apply(dir, key) {
  if (!KEY_RE.test(String(key || ""))) refuse("key", `"${key}" is not a 12-character commit SHA`);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) refuse(dir, "no such folder");
  const sites = [], loads = new Set();
  const read = (f) => { const p = path.join(dir, f); if (!fs.existsSync(p)) refuse(f, "not found"); return fs.readFileSync(p, "utf8"); };
  const lineOf = (src, i) => src.slice(0, i).split("\n").length;
  const needFile = (from, u) => { const p = path.posix.normalize(path.posix.join(path.posix.dirname(from), bare(u))); if (!fs.existsSync(path.join(dir, p))) refuse(from, `loads ${bare(u)}, which is not in the folder`); loads.add(p); };
  const out = {};

  // index.html: <script src> and <link href>
  {
    const f = "index.html", src = read(f);
    let scripts = 0;
    out[f] = src.replace(/<(script|link)\b[^>]*>/gi, (tag, kind, i) => {
      const attr = kind.toLowerCase() === "script" ? "src" : "href";
      return tag.replace(new RegExp(`(\\s${attr}\\s*=\\s*)(["'])([^"']*)\\2`, "i"), (m, pre, qt, u) => {
        if (!isLocal(u)) return m;
        if (kind.toLowerCase() === "script") scripts++;
        needFile(f, u);
        const to = withKey(u, key);
        sites.push({ file: f, line: lineOf(src, i), from: u, to });
        return `${pre}${qt}${to}${qt}`;
      });
    });
    if (!scripts) refuse(f, "no local <script src> found");
  }
  // the worker's address
  for (const w of WORKERS) {
    const src = read(w.file);
    if (!src.includes(w.call)) refuse(w.file, `\`${w.call}\` not found`);
    const m = w.url.exec(src);
    if (!m) refuse(w.file, "the worker's address (`url: \"botworker.js\"`) not found");
    needFile("index.html", m[2]);   // the worker is opened relative to the page, not to app/
    const to = withKey(m[2], key);
    sites.push({ file: w.file, line: lineOf(src, m.index), from: m[2], to });
    out[w.file] = src.replace(w.url, `$1${to}$4`);
  }
  // importScripts(...)
  for (const f of IMPORTERS) {
    const src = read(f);
    let calls = 0;
    out[f] = src.replace(/\bimportScripts\s*\(([^)]*)\)/g, (call, args, i) => {
      calls++;
      const names = args.replace(/(["'])([^"']+)\1/g, (m, qt, u) => {
        if (!isLocal(u)) return m;
        needFile(f, u);
        const to = withKey(u, key);
        sites.push({ file: f, line: lineOf(src, i), from: u, to });
        return `${qt}${to}${qt}`;
      });
      return `importScripts(${names})`;
    });
    if (!calls) refuse(f, "no importScripts(...) found");
  }
  // version.js: files: "<key>" after date
  {
    const f = "version.js", src = read(f);
    const re = /(\bdate:\s*(?:null|"[^"]*"))(?:,\s*files:\s*(?:null|"[^"]*"))?/;
    if (!re.test(src)) refuse(f, "could not find `date: …` to put `files` beside");
    out[f] = src.replace(re, `$1, files: "${key}"`);
  }
  for (const [f, text] of Object.entries(out)) fs.writeFileSync(path.join(dir, f), text);
  return { sites, loads: [...loads].sort() };
}

module.exports = { apply, isLocal, withKey, WORKERS, IMPORTERS, KEY_RE, Refusal };

if (require.main === module) {
  const [dir, key] = process.argv.slice(2);
  if (!dir || !key) { console.error("usage: node tools/file-keys.js <published folder> <key>"); process.exit(2); }
  try {
    const r = apply(path.resolve(dir), key);
    console.log(`Keyed ${r.sites.length} file addresses in ${dir} with ?v=${key} (${r.loads.length} files).`);
  } catch (e) {
    if (e instanceof Refusal) { console.error(`file-keys refused: ${e.message}`); process.exit(1); }
    throw e;
  }
}
