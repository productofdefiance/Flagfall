// lone_holder (Brief 065): a side's last unit, on its flag, ends the turn open to an attack it could have braced for, or
// leaves the flag.
"use strict";
const { canReach } = require("../chances.js");

/** The side's last unit if it stands on its flag, or null. */
function lone(E, st, side) { const own = E.alive(st).filter((u) => u.team === side); return own.length === 1 && E.isHolder(st, own[0]) ? own[0] : null; }

module.exports = {
  id: "lone_holder", version: 1,
  about: "A side's last unit holds its flag and ends the turn unbraced with the Command and Stamina to brace (it didn't attack or warm up instead), and an enemy can attack it next turn; or it leaves the flag.",
  find(ctx) {
    const { E, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      if (!turn.ended) continue;
      const end = m.lite[turn.end], u = lone(E, end, turn.side), next = m.lite[turn.end + 1];
      if (u) {
        const cost = end.rs.game.braceCost;
        if (u.braced || u.attackedThis || u.sp === "warm" || u.stam < cost || end.cmd < cost || next.phase !== "play") continue;
        const t = E.unitByUid(next, u.uid), by = E.alive(next).filter((e) => e.team !== turn.side && canReach(next, e, t)).map((e) => e.uid);
        if (by.length) out.push(ctx.moment(this, turn, turn.end, u.uid, { units: [u.uid].concat(by), hexes: [u.hex], what: "unbraced",
          text: `${u.id}, the last unit, held the flag (${u.hex}, pool ${E.fmt(E.effHp(end, u))}) unbraced with ${E.fmt(u.stam)} Stamina and ${E.fmt(end.cmd)} Command left; ${by.map((x) => E.unitByUid(next, x).id).join(", ")} could attack it` }));
        continue;
      }
      // It was the lone holder during this side-turn and isn't on its flag at the end: the step before it left.
      for (let i = turn.end - 1; i >= turn.start; i--) {
        const x = lone(E, m.lite[i], turn.side), now = x && E.unitByUid(end, x.uid);
        if (!x || now.hp <= 0) continue;
        out.push(ctx.moment(this, turn, i, x.uid, { units: [x.uid], hexes: [x.hex, now.hex], what: "left",
          text: `${x.id}, the last unit, left its flag (${x.hex}) and ended the turn on ${now.hex}` }));
        break;
      }
    }
    return out;
  },
  /** For the exam: the question came up if the unit was its side's lone holder at some point and saw the turn's end. */
  arose(ctx, turn, subject) {
    const { E, m } = ctx;
    if (E.unitByUid(m.lite[turn.end], subject).hp <= 0) return false;
    for (let i = turn.start; i <= turn.end; i++) { const u = lone(E, m.lite[i], turn.side); if (u && u.uid === subject) return true; }
    return false;
  }
};
