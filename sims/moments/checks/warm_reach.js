// warm_reach (Brief 065): a unit ends its side's turn in reach of an enemy special that is already warm.
"use strict";
const { inWarmReach } = require("../../lab/measures.js");   // the reach the lab's specialsafety measure uses

module.exports = {
  id: "warm_reach", version: 1,
  about: "A unit (not a flag holder) ends its side's turn in reach of an enemy special that is already warm: whether it entered or stayed, which special, and whether that special hit or removed it next turn.",
  find(ctx) {
    const { E, Bot, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      if (!turn.ended) continue;
      const st = m.lite[turn.end], now = inWarmReach(E, Bot, st, turn.side);
      if (!now) continue;
      const was = inWarmReach(E, Bot, m.lite[turn.start], turn.side) || new Map(), next = m.turns[turn.index + 1];
      for (const [uid, by] of now) {
        const u = E.unitByUid(st, uid), specials = by.map((w) => { const x = E.unitByUid(st, w); return { unit: w, special: E.specialOf(st, x), hex: x.hex }; });
        let result = next && (next.ended || m.result) ? "not hit" : null;   // null: that turn was never played out
        if (next) for (let i = next.start; i < next.end; i++) {
          const a = m.actions[i], ev = m.events[i];
          if (a.type !== "special" || !by.includes(a.uid) || !ev || !(ev.targets || []).some((t) => t.uid === uid)) continue;
          result = E.unitByUid(m.lite[i + 1], uid).hp <= 0 ? "removed" : "hit";
        }
        const how = was.has(uid) ? "stayed" : "entered";
        out.push(ctx.moment(this, turn, turn.end, uid, { units: [uid].concat(by), hexes: [u.hex].concat(specials.map((x) => x.hex)), how, specials, braced: !!u.braced, result,
          text: `${u.id} (${u.hex}${u.braced ? ", braced" : ""}) ${how} in reach of ${specials.map((x) => `${E.unitByUid(st, x.unit).id}'s warm ${E.specialName(x.special)} (${x.hex})`).join(" and ")}${result ? `; ${result} next turn` : ""}` }));
      }
    }
    return out;
  },
  /** For the exam: the special is warm from the turn's start, so the question came up if the unit saw the turn's end. */
  arose(ctx, turn, subject) { const u = ctx.E.unitByUid(ctx.m.lite[turn.end], subject); return u.hp > 0; }
};
