// luck (Brief 065): unlikely removals that landed, likely ones that failed, and each side's damage against the average.
"use strict";
const UNLIKELY = 0.1;   // a removal at most this likely that landed
const LIKELY = 0.9;     // a removal at least this likely that failed
const { rolls, after, removeChance, sideTotal } = require("../chances.js");

module.exports = {
  id: "luck", version: 1,
  about: "A kill with a chance of 10% or less that landed, or of 90% or more that failed. Also, per side, the damage its attacks and pulls dealt minus the damage expected (never more than the target had left).",
  find(ctx) {
    const { E, m } = ctx, out = [];
    for (const turn of ctx.turns) for (let i = turn.start; i < turn.end; i++) {
      const a = m.actions[i], st = m.lite[i];
      if (a.type !== "attack") continue;
      const chance = removeChance(st, [a], a.target), t = E.unitByUid(st, a.target), u = E.unitByUid(st, a.uid), landed = E.unitByUid(m.lite[i + 1], a.target).hp <= 0;
      if (!((landed && chance <= UNLIKELY) || (!landed && chance >= LIKELY))) continue;
      out.push(ctx.moment(this, turn, i, a.target, { units: [u.uid, t.uid], hexes: [u.hex, t.hex], chance, landed, die: a.die,
        text: `${u.id} (${u.hex}) ${landed ? "removed" : "failed to remove"} ${t.id} (${t.hex}) on a ${a.die}: a ${Math.round(chance * 100)}% chance` }));
    }
    return out;
  },
  /** Per side: damage dealt by rolled attacks and pulls, less what an average of every roll would have dealt. */
  sides(ctx) {
    const { E, m } = ctx, sum = { N: { dealt: 0, expected: 0 }, S: { dealt: 0, expected: 0 } };
    for (const turn of ctx.turns) for (let i = turn.start; i < turn.end; i++) {
      const a = m.actions[i], st = m.lite[i], foe = E.foeOf(turn.side);
      if (a.type !== "attack" && a.type !== "pull") continue;
      const had = sideTotal(st, foe);
      sum[turn.side].dealt += had - sideTotal(m.lite[i + 1], foe);
      for (const [die, p] of rolls(st)) { const s = after(st, [a], die); if (s) sum[turn.side].expected += p * (had - sideTotal(s, foe)); }
    }
    const r = (x) => Math.round(x * 100) / 100, side = (x) => ({ dealt: r(x.dealt), expected: r(x.expected), luck: r(x.dealt - x.expected) });
    return { N: side(sum.N), S: side(sum.S) };
  },
  arose: null   // dice, not a decision: the exam has nothing to ask
};
