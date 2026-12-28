// Runs the checks in checks/ over a match (Brief 065). A check is one file; adding one needs no edit anywhere else.
"use strict";
const fs = require("fs"), path = require("path");
const Core = require("./core.js");

const DIR = path.join(__dirname, "checks");
const CHECKS = fs.readdirSync(DIR).filter((f) => f.endsWith(".js")).sort().map((f) => {
  const c = require(path.join(DIR, f));
  if (c.id !== path.basename(f, ".js") || !Number.isInteger(c.version) || !c.about || typeof c.find !== "function") throw new Error(`checks/${f}: a check exports id (its file name), version, about and find`);
  return c;
});
const byId = (id) => { const c = CHECKS.find((x) => x.id === id); if (!c) throw new Error(`no check named ${id}`); return c; };
/** { check id: version } of every check here. */
const versions = () => Object.fromEntries(CHECKS.map((c) => [c.id, c.version]));

/** What a check gets: the loaded match `m`, the engine, the bot, and the side-turns to look at (all, or `only` those). `all`:
    a check also returns what it otherwise leaves aside (marked `aside`). */
function context(match, only, all) {
  const m = Core.load(match);
  return { m, E: Core.E, Bot: Core.Bot, turns: only || m.turns, all: !!all,
    /** A moment: its address, turn and side, who it is about (`subject`, which the exam compares), units, hexes, facts. */
    moment: (check, turn, step, subject, facts) => Object.assign({ check: check.id, version: check.version, address: Core.address(m, step), match: m.hash, step, turn: turn.turn, side: turn.side, subject }, facts) };
}
/** Every moment of a match, by step then check. `ids`: only these checks. `times` (an object): filled with ms per check.
    `all`: also the ones a check leaves aside. */
function moments(match, ids, times, all) {
  const ctx = context(match, null, all), out = [];
  for (const c of CHECKS) {
    if (ids && !ids.includes(c.id)) continue;
    const t = Date.now();
    out.push(...c.find(ctx));
    if (times) times[c.id] = Date.now() - t;
  }
  return out.sort((a, b) => a.step - b.step);
}
/** What the checks only know in hindsight (a check's own `hindsight`), given the moments found: for the report, never counted
    as moments and never exam items. */
function hindsight(match, found) { const ctx = context(match); return CHECKS.filter((c) => c.hindsight).flatMap((c) => c.hindsight(ctx, found)); }
module.exports = { CHECKS, byId, versions, context, moments, hindsight };
