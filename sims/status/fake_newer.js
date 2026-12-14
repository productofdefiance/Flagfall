/* Brief 044-3: preload for test_results_pin.js (node -r sims/status/fake_newer.js <test>). Makes every
   trends.fileReader(top) see one more release run, newer than anything filed: v9.99.00, dated 1 Jan 2099, its folder
   a copy of the newest real release run's. A status check that reads "the newest run in results/" then reads this one
   and fails; a check pinned through pinned.js never sees it. Not a test itself. */
"use strict";
const path = require("path");
const TR = require(path.join(__dirname, "trends.js"));

const FAKE = { id: "2099-01-01_release_release-v9-99-00", date: "2099-01-01", version: "v9.99.00", kind: "release" };
FAKE.path = `${FAKE.version}/${FAKE.id}`;
const csvCell = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

function withFakeNewer(reader) {
  const idx = reader.text("results/index.csv");
  if (idx == null) return reader;
  const rows = TR.parseCsv(idx).filter((r) => r.kind === "release" && r.path && TR.versionOfId(r.id))
    .sort((a, b) => TR.verCmp(TR.versionOfId(a.id), TR.versionOfId(b.id)));
  const real = rows[rows.length - 1];
  if (!real) return reader;
  const head = idx.split("\n")[0].replace(/\r$/, "").split(",");
  const line = head.map((h) => csvCell(FAKE[h] != null ? FAKE[h] : h === "question" || h === "answer" ? String(real[h] || "").split(TR.versionOfId(real.id)).join(FAKE.version) : real[h] || "")).join(",");
  const lines = idx.split("\n");
  const fakeIdx = [lines[0], line, ...lines.slice(1)].join("\n");
  const map = (p) => (p.startsWith(`results/${FAKE.path}/`) ? `results/${real.path}/` + p.slice(`results/${FAKE.path}/`.length) : p);
  return Object.assign({}, reader, {
    text: (p) => {
      if (p === "results/index.csv") return fakeIdx;
      const t = reader.text(map(p));
      // run.json names its own id and version: the fake's, so the run reads as v9.99.00 everywhere.
      return t != null && p === `results/${FAKE.path}/run.json` ? t.split(real.id).join(FAKE.id).split(TR.versionOfId(real.id)).join(FAKE.version) : t;
    },
    buffer: (p) => (reader.buffer ? reader.buffer(map(p)) : null)
  });
}

const orig = TR.fileReader;
TR.fileReader = (top) => withFakeNewer(orig(top));
module.exports = { FAKE, withFakeNewer };
