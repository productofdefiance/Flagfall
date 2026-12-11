// Job orders (Brief 008): read, check and number their games. The format is described in results/README.md.
"use strict";
/** Every game of an order: [{ matchup, index (within the matchup), global (across the order) }]. */
function gamesOf(order) {
  const out = []; let global = 0;
  for (const mu of order.matchups || []) for (let i = 0; i < (mu.games || 0); i++) out.push({ matchup: mu, index: i, global: global++ });
  return out;
}
/** The watch spec of one game of a matchup (Brief 012 §0.1: in one place, so the lab, its tests and the board read a
    matchup the same way). g: { seed, v, aTeam, first, A, B } with A and B the matchup's brains ({ id }). The mixes
    (mix, mix_a, mix_b; default mixed), the squad rule (squad), each side's own lineup (lineup_a, lineup_b: card lists),
    and the sim-only switches and numbers (switches_off, set) all go into the spec, so the replay link carries them. */
function specOf(mu, g) {
  const aN = g.aTeam === "N", side = (a, b) => (aN ? [a, b] : [b, a]);
  const [mixN, mixS] = side(mu.mix_a || mu.mix || "mixed", mu.mix_b || mu.mix || "mixed");
  const [n, s] = side(g.A.id, g.B.id);
  const spec = { seed: g.seed, v: g.v, rules: mu.rules, format: mu.format, n, s, mixN, mixS, first: g.first };
  if (mu.squad) spec.squad = mu.squad;
  const [lineN, lineS] = side(mu.lineup_a || null, mu.lineup_b || null);
  if (lineN) spec.lineN = lineN;
  if (lineS) spec.lineS = lineS;
  if (Array.isArray(mu.switches_off) && mu.switches_off.length) spec.off = mu.switches_off.slice();
  if (mu.set && typeof mu.set === "object" && Object.keys(mu.set).length) spec.set = Object.assign({}, mu.set);
  return spec;
}
/** Why the board would refuse a matchup's games (Brief 012 §0.1): its lineups, squad rule, switches and numbers, checked
    as the board checks a watch link (W = board/watch.js; squad.js does the lineup check). Brains are left to check():
    their sentences are dropped here. Both sides are checked, as brain A plays North in half the games. null if fine. */
function linkProblem(W, mu) {
  const g = (aTeam) => ({ seed: "CHECK", v: null, aTeam, first: "N", A: { id: String(mu.a) }, B: { id: String(mu.b) } });
  for (const aTeam of ["N", "S"]) {
    const why = W.problem(specOf(mu, g(aTeam)));
    const rest = why && why.split(/(?<=\.) (?=[A-Z])/).filter((x) => !/brain/i.test(x)).join(" ");
    if (rest) return rest;
  }
  return null;
}
/** Problems that stop an order from running, in plain words ([] if none). Unknown kinds, measures and fields are
    allowed: they're reported, never refused. */
function check(order, known) {
  const p = [];
  if (!order || typeof order !== "object") return ["The job order is not a JSON object."];
  if (!order.id || !/^[a-z0-9][a-z0-9-]*$/.test(order.id)) p.push("id: lowercase letters, digits and hyphens (it becomes the folder's topic).");
  if (!order.kind || !/^[a-z][a-z0-9-]*$/.test(order.kind)) p.push("kind: a lowercase word (see results/README.md for the list; a new one is allowed).");
  if (!order.question) p.push("question: say what the run should answer.");
  if (!Array.isArray(order.matchups) || !order.matchups.length) p.push("matchups: at least one.");
  const names = new Set();
  for (const [i, mu] of (order.matchups || []).entries()) {
    const at = `matchup ${i + 1}${mu && mu.name ? ` (${mu.name})` : ""}`;
    if (!mu.name || !/^[a-z0-9][a-z0-9-]*$/.test(mu.name)) p.push(`${at}: name, lowercase with hyphens.`);
    else if (names.has(mu.name)) p.push(`${at}: the name is used twice.`); else names.add(mu.name);
    for (const k of ["a", "b", "rules", "format"]) if (!mu[k]) p.push(`${at}: needs "${k}".`);
    if (!(mu.games > 0)) p.push(`${at}: games must be a positive number.`);
    if (known && mu.rules && !known.rules(mu.rules)) p.push(`${at}: rule set ${mu.rules} is not on this board.`);
    if (known) for (const k of ["a", "b"]) if (mu[k] && !known.brain(String(mu[k]).split(":")[0])) p.push(`${at}: brain ${mu[k]} is not on this board.`);
    // Brief 012 §0.1: lineups, squad rule, switches and numbers checked as the board will check the link (squad.js).
    if (known && known.matchup && mu.rules && known.rules(mu.rules)) { const why = known.matchup(mu); if (why) p.push(`${at}: ${why}`); }
  }
  return p;
}
module.exports = { gamesOf, check, specOf, linkProblem };
