// missed_kill (Briefs 065 and 065-2): one unit could have removed an enemy this side-turn, and the enemy was alive at its end.
"use strict";
const MIN_CHANCE = 0.9;   // a removal at least this likely counts
const { bestRemoval, strikeHexes, canStrike } = require("../chances.js");

/** The best single-unit removal of each of `foes` (uids) in one side-turn: Map uid → { step, unit, ...bestRemoval }.
    The highest chance, then the earliest step, then the least Command. */
function chancesIn(ctx, turn, foes) {
  const { E, m } = ctx, best = new Map();
  for (let step = turn.start; step <= turn.end; step++) {
    const st = m.lite[step];
    if (st.phase !== "play" || st.cmd < st.rs.game.attackCost) continue;
    const open = foes.filter((id) => !(best.has(id) && best.get(id).chance === 1) && E.unitByUid(st, id).hp > 0);
    if (!open.length) break;
    const now = new Map();
    for (const u of E.alive(st)) {
      if (u.team !== turn.side || !canStrike(u)) continue;
      const hexes = strikeHexes(st, u);
      if (!hexes.length) continue;
      for (const id of open) {
        const r = bestRemoval(st, u, E.unitByUid(st, id), { min: MIN_CHANCE, hexes }), had = now.get(id);
        if (r && (!had || r.chance > had.chance || (r.chance === had.chance && r.cost < had.cost))) now.set(id, Object.assign({ step, unit: u.uid }, r));
      }
    }
    for (const [id, r] of now) if (!best.has(id) || r.chance > best.get(id).chance) best.set(id, r);
  }
  return best;
}

/** Did `uid` remove an enemy itself in this side-turn? */
function removedSomeone(ctx, turn, uid) {
  const { E, m } = ctx, foes = (st) => E.alive(st).filter((u) => u.team !== turn.side).length;
  for (let i = turn.start; i < turn.end; i++) if (m.actions[i].uid === uid && foes(m.lite[i + 1]) < foes(m.lite[i])) return true;
  return false;
}

module.exports = {
  id: "missed_kill", version: 2,
  about: "One unit that could still act had a legal move and attack, or a charged special, that removes an enemy with a chance of 90% or more within the Command left, and that enemy was alive when the turn ended. Marked `swap` when the same unit removed another enemy that turn, `holder` when it was holding its flag.",
  find(ctx) {
    const { E, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      if (!turn.ended) continue;
      const end = m.lite[turn.end], foes = E.alive(end).filter((x) => x.team !== turn.side).map((x) => x.uid);
      for (const [id, r] of chancesIn(ctx, turn, foes)) {
        const st = m.lite[r.step], u = E.unitByUid(st, r.unit), t = E.unitByUid(st, id), certain = r.chance === 1, swap = removedSomeone(ctx, turn, r.unit), holder = E.isHolder(st, u);
        const next = m.turns[turn.index + 1], later = next && next.ended ? E.unitByUid(m.lite[next.end], id).hp > 0 : null;
        out.push(ctx.moment(this, turn, r.step, id, { units: [u.uid, id], hexes: [u.hex, r.from, t.hex], chance: r.chance, certain, swap, holder, actions: r.actions, command: r.cost + st.rs.game.attackCost, alive_next: later,
          text: `${u.id} (${u.hex}) could remove ${t.id} (${t.hex}, HP ${E.fmt(E.effHp(st, t))}${E.isHolder(st, t) ? " with its flag" : ""}) ${certain ? "for certain" : `at ${Math.round(r.chance * 100)}%`}${r.special ? ` with ${E.specialName(r.special)}` : ""}${r.from !== u.hex ? ` from ${r.from}` : ""}; it lived${swap ? " (swap: the same unit removed another)" : ""}${holder ? " (holder: it was holding its flag)" : ""}` }));
      }
    }
    return out;
  },
  /** For the exam: did a removal of this enemy come up at all in the side-turn? */
  arose(ctx, turn, subject) { return chancesIn(ctx, turn, [subject]).has(subject); }
};
