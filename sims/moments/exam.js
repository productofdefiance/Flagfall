// Plays a brain through saved moments (Brief 065).
// node sims/moments/exam.js --bank <folder> --brain <spec> [--against <spec>] [--json <file>] [--cores <n>]
// A bank item is { id, check, version, step, subject, units, text, record (compact) }. The brain plays the item's whole
// side-turn from its start, on each of the dice seeds below, and the same check looks at what it did:
//   failed       it raises a moment for the same unit
//   traded       warm_reach only: it raises one, but the unit dealt damage that turn (Brief 065-3)
//   passed       it raises none, and the situation came up
//   not reached  the situation never came up (never a pass)
"use strict";
const fs = require("fs"), path = require("path");
const Core = require("./core.js"), { byId, context } = require("./checks.js"), { dealtIn } = require("./trades.js");
const SEEDS = ["EXAM-0001", "EXAM-0002", "EXAM-0003", "EXAM-0004", "EXAM-0005"];
const NOTE = "This reports and never gates: a flagged moment isn't always a mistake.";

/** What the check says of `subject` in one side-turn just played. */
function verdict(check, ctx, turn, subject) {
  if (check.find(ctx).some((x) => x.subject === subject)) return check.id === "warm_reach" && dealtIn(ctx.m, turn, subject) ? "traded" : "failed";
  return check.arose(ctx, turn, subject) ? "passed" : "not reached";
}
/** One item, one brain: [ "passed" | "failed" | "traded" | "not reached" ] in the seeds' order. */
function sit(item, spec) {
  const check = byId(item.check);
  if (!check.arose) throw new Error(`${item.id}: ${item.check} is about dice, not a decision, so there is nothing to examine`);
  const m = Core.load(item.record), out = [];
  if (!m.ok) throw new Error(`${item.id}: ${m.error}`);
  const start = Core.turnStart(m, item.step);
  for (const seed of SEEDS) {
    const p = Core.playOn(m, start, { dice: "fresh", seed, brains: spec, turns: 1 }), turn = p.turns.find((t) => t.start === start), ctx = context(p, [turn]);
    out.push(verdict(check, ctx, turn, item.subject));
    if (!p.drawsUsed) { while (out.length < SEEDS.length) out.push(out[0]); break; }   // no dice rolled: every seed plays the same
  }
  return out;
}
const job = (task) => sit(task.item, task.spec);
function readBank(dir) {
  const items = fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort().map((x) => JSON.parse(fs.readFileSync(path.join(dir, x), "utf8")));
  if (!items.length) throw new Error(`${dir} has no items`);
  return items;
}
const tally = (list) => ({ passed: list.filter((x) => x === "passed").length, failed: list.filter((x) => x === "failed").length, traded: list.filter((x) => x === "traded").length, not_reached: list.filter((x) => x === "not reached").length });
async function exam(items, specs, cores) {
  const res = await require("./pool.js").run(__filename, specs.flatMap((spec) => items.map((item) => ({ item, spec }))), cores);
  const rows = items.map((item, i) => ({ id: item.id, check: item.check, text: item.text, old_check: item.version !== byId(item.check).version, results: specs.map((_, k) => res[k * items.length + i]) }));
  for (const r of rows) r.changed = specs.length > 1 && JSON.stringify(r.results[0]) !== JSON.stringify(r.results[1]);
  const total = (list) => specs.map((_, k) => tally(list.flatMap((r) => r.results[k])));
  return { kind: "moments-exam", brains: specs, seeds: SEEDS, rows, by_check: Object.fromEntries([...new Set(rows.map((r) => r.check))].sort().map((c) => [c, { items: rows.filter((r) => r.check === c).length, totals: total(rows.filter((r) => r.check === c)) }])), totals: total(rows), note: NOTE };
}
function print(d) {
  const t = (x) => `${x.passed} / ${x.failed} / ${x.traded} / ${x.not_reached}`, w = Math.max(...d.brains.map((b) => b.length), 20), pad = (x) => String(x).padEnd(w + 2), out = [];
  out.push(`${d.rows.length} items, ${d.seeds.length} dice seeds each. Every cell: passed / failed / traded / not reached.`, "");
  out.push("check".padEnd(16) + "items  " + d.brains.map(pad).join(""));
  for (const [c, x] of Object.entries(d.by_check)) out.push(c.padEnd(16) + String(x.items).padEnd(7) + x.totals.map((y) => pad(t(y))).join(""));
  out.push("all".padEnd(16) + String(d.rows.length).padEnd(7) + d.totals.map((y) => pad(t(y))).join(""), "", d.note, "", "Item by item");
  for (const r of d.rows) out.push(`${r.id.padEnd(26)}${r.results.map((x) => pad(t(tally(x)))).join("")}${r.old_check ? "(saved under another version of this check) " : ""}${r.text}`);
  if (d.brains.length > 1) {
    const ch = d.rows.filter((r) => r.changed);
    out.push("", `Changed from ${d.brains[0]} to ${d.brains[1]}: ${ch.length || "none"}`);
    for (const r of ch) out.push(`${r.id}: ${r.results.map((x) => t(tally(x))).join(" → ")}`);
  }
  return out.join("\n");
}
module.exports = { SEEDS, verdict, sit, exam, print, readBank, job };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), opt = {};
  for (let i = 0; i < args.length; i += 2) opt[args[i].replace(/^--/, "")] = args[i + 1];
  if (!opt.bank || !opt.brain || Object.keys(opt).some((k) => !["bank", "brain", "against", "json", "cores"].includes(k) || opt[k] === undefined)) { console.error("node sims/moments/exam.js --bank <folder> --brain <spec> [--against <spec>] [--json <file>] [--cores <n>]"); process.exit(2); }
  const specs = [opt.brain].concat(opt.against ? [opt.against] : []);
  for (const s of specs) Core.brainOf(s);   // a typo stops here
  const d = await exam(readBank(opt.bank), specs, +opt.cores || 0);
  console.log(print(d));
  if (opt.json) { fs.writeFileSync(opt.json, JSON.stringify(d, null, 1) + "\n"); console.error(`written: ${opt.json}`); }
})().catch((e) => { console.error(e.message); process.exit(1); });
