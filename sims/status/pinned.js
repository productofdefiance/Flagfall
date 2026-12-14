/* Brief 044-3: what the status checks read from results/, pinned to the runs they were written for.
   A check that reads the live results/ folder and expects the text of "the newest release run" breaks the moment the
   lab files a newer one, and then every release results pull request fails its checks and never merges (#148, F048-2).
   frozenReader hides every release run (and same-games line) for a version newer than upTo, as results/index.csv and
   results/same.csv are read; the run folders stay as they are. One place, used by test_trends.js (Brief 037-3, pinned at
   v3.22.00), test_board.js, test_page.js and test_page_browser.js (pinned at STATUS_PIN).
   Node 20, no packages. Not a test itself. */
"use strict";
const TR = require("./trends.js");

/** The release run the status board and page checks were written against (Release run v4.01.00 · 12 Dec, 31.9%, 0.73 s). */
const STATUS_PIN = "v4.01.00";

const csvCell = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
/** reader ({ text(p), buffer(p) }) → the same reader with results/index.csv and results/same.csv cut to versions ≤ upTo. */
function frozenReader(reader, upTo) {
  const keep = (r) => {
    const v = r.kind === "release" ? TR.versionOfId(r.id) : r.kind === "same" ? r.version : null;
    return !v || TR.verCmp(v, upTo) <= 0;
  };
  const filter = (text) => {
    if (text == null) return text;
    const head = String(text).split("\n")[0].replace(/\r$/, "").split(",");
    const rows = TR.parseCsv(text).filter((r) => keep(Object.assign({ kind: r.kind || "same" }, r)));
    return head.join(",") + "\n" + rows.map((r) => head.map((h) => csvCell(r[h] == null ? "" : r[h])).join(",")).join("\n") + (rows.length ? "\n" : "");
  };
  return Object.assign({}, reader, { text: (p) => (p === "results/index.csv" || p === "results/same.csv" ? filter(reader.text(p)) : reader.text(p)) });
}
/** The repository's results/ as the status checks read them: TR.fileReader(top), pinned at upTo (default STATUS_PIN). */
function statusReader(top, upTo) { return frozenReader(TR.fileReader(top), upTo || STATUS_PIN); }

module.exports = { STATUS_PIN, frozenReader, statusReader };
