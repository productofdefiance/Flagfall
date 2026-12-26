// Builds the exam's public bank from seeds (Brief 065): moments from computer-only matches, never a human's.
// node sims/moments/bank.js --out <folder> [--list] [--cores <n>]
// The same code and seeds give the same bank. A later change to a check or a brain can change it: rebuild it then, read
// the new `certain` items by hand and bring DROPPED up to date.
"use strict";
const fs = require("fs"), path = require("path");
const Core = require("./core.js"), { moments } = require("./checks.js"), { W } = Core;
const rng = require("../../board/tests/rng.js");

const RULES = "v3.15";                                  // the newest rule set when the bank was built
const FORMATS = ["blitz5", "std7", "s9", "s13"];
const PAIRS = [["brain17", "brain17"], ["brain17", "brain13"], ["brain10", "brain17"], ["brain13", "brain10"]];   // several brains, so the faults vary
const MATCHES = 18;                                     // per format
const PER_FORMAT = 10, PER_MATCH = 2;
// Items per format, rarest check first. `certain`: missed_kill at 100%.
const WANT = [["idle", 1], ["lone_holder", 1], ["likely", 1], ["certain", 4], ["wounded_reach", 2], ["warm_reach", 1]];
// Read by hand and left out: address → why (Brief 065's Report).
const DROPPED = {
  "444d40f7:123@119": "the last turn of a lost match: the removal changes nothing",
  "919f4914:136@22": "the same Arrow Storm helped remove a full-strength unit instead",
  "2c049e7a:130@69": "the same Bullseye helped remove a full-strength unit instead",
  "03ee9c09:139@21": "the Light Cavalry would have ended alone among five enemies for a 3 HP unit",
  "d26034eb:181@134": "the same attacker helped remove another unit instead",
  "4d27eeba:238@167": "the same attacker helped remove another unit instead",
  "328600d3:186@85": "the same Bullseye did 15 to a full-strength Heavy Cavalry instead"
};

/** A certain removal is worth asking about only if its attacker isn't the flag holder (it is often right to stay) and
    removed nobody itself that turn (one removal swapped for another). Any other is left out before the hand reading. */
function worthAsking(m, x) {
  if (!x.certain) return true;
  const { E } = Core, t = Core.turnAt(m, x.step), by = x.units[0], foes = (st) => E.alive(st).filter((u) => u.team !== x.side).length;
  if (E.isHolder(m.lite[x.step], E.unitByUid(m.lite[x.step], by))) return false;
  for (let i = t.start; i < t.end; i++) if (m.actions[i].uid === by && foes(m.lite[i + 1]) < foes(m.lite[i])) return false;
  return true;
}
const kindOf = (x) => (x.check === "missed_kill" ? (x.certain ? "certain" : "likely") : x.check);
/** Plays one computer-only match: its compact record. */
function job(spec) {
  const { m, st } = W.playOut(spec);
  return Core.compact({ ruleset: m.rs, opts: m.opts, brains: m.brains, actions: st.actions, result: st.result });
}
const specs = () => FORMATS.flatMap((format) => Array.from({ length: MATCHES }, (_, i) => {
  const [n, s] = PAIRS[i % PAIRS.length];
  return { rules: RULES, format, n, s, mixN: "default", mixS: "default", first: i % 2 ? "S" : "N", seed: W.seedFrom(rng(`moments-bank:${format}`, i)) };
}));
/** The items picked from the played matches, in format order. */
function pick(records) {
  const items = [];
  for (const format of FORMATS) {
    const pool = records.filter((r) => r.opts.format === format).map((r) => { const m = Core.load(r); return { r, used: 0, list: moments(m).filter((x) => !(x.address in DROPPED) && worthAsking(m, x)) }; }), mine = [];
    const take = (kind, most) => {
      let n = 0;
      for (const p of pool) {   // one a match at a time, so a kind is spread over matches
        if (n >= most || mine.length >= PER_FORMAT) break;
        const c = p.list.filter((x) => kindOf(x) === kind && !mine.some((y) => y.x === x));
        if (!c.length || p.used >= PER_MATCH) continue;
        const x = c[Math.floor(rng(`moments-bank-pick:${kind}`, parseInt(x0(p.r), 16) % 1e6)() * c.length)];
        mine.push({ x, r: p.r }); p.used++; n++;
      }
      return n;
    };
    for (const [kind, n] of WANT) take(kind, n);
    for (const kind of ["certain", "wounded_reach", "warm_reach"]) if (mine.length < PER_FORMAT) take(kind, PER_FORMAT - mine.length);   // a rare check found too few: fill up
    for (const { x, r } of mine) items.push({ id: `${format}-${String(items.filter((i) => i.id.startsWith(format)).length + 1).padStart(2, "0")}-${kindOf(x)}`, check: x.check, version: x.version, step: x.step, address: x.address, subject: x.subject, units: x.units, certain: !!x.certain, text: `${x.turn}${x.side} ${x.text}`, record: r });
  }
  return items;
}
const x0 = (r) => W.actionsHash(r.actions).slice(0, 8);
async function build(cores) { return pick(await require("./pool.js").run(__filename, specs(), cores)); }

module.exports = { build, pick, specs, job, DROPPED };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), get = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
  if (!get("--out")) { console.error("node sims/moments/bank.js --out <folder> [--list] [--cores <n>]"); process.exit(2); }
  const items = await build(+get("--cores") || 0), out = get("--out");
  fs.mkdirSync(out, { recursive: true });
  for (const it of items) fs.writeFileSync(path.join(out, `${it.id}.json`), JSON.stringify(it) + "\n");
  const stale = fs.readdirSync(out).filter((x) => x.endsWith(".json") && !items.some((it) => `${it.id}.json` === x));
  if (args.includes("--list")) for (const it of items) console.log(`${it.id}  ${it.address}  ${it.text}`);
  console.log(`${items.length} items from ${new Set(items.map((i) => i.address.split("@")[0])).size} matches written to ${out}; ${items.filter((i) => i.certain).length} certain.`);
  if (stale.length) console.log(`Not from this build (left alone; delete them yourself): ${stale.join(", ")}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
