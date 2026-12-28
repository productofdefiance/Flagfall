// idle (Brief 065): a unit that isn't the holder does nothing for several of its side's turns while Command goes unused.
"use strict";
const TURNS = 3;     // at least this many of its side's turns in a row
const COMMAND = 3;   // at least this much Command unused in each

/** Did `uid` do nothing in this side-turn (ended, alive, not on its flag) with the Command unused? */
function idleIn(ctx, turn, uid) {
  const { E, m } = ctx, st = m.lite[turn.end], u = E.unitByUid(st, uid);
  if (!turn.ended || u.hp <= 0 || E.isHolder(st, u) || st.cmd < COMMAND) return false;
  for (let i = turn.start; i < turn.end; i++) { const a = m.actions[i]; if ((a.uid === uid && a.type !== "done") || a.with === uid) return false; }
  return true;
}

module.exports = {
  id: "idle", version: 1,
  about: "A unit that is not the holder does nothing for 3 or more of its side's turns in a row while at least 3 Command went unused in each. One moment per run, at the end of its third turn.",
  find(ctx) {
    const { E, m } = ctx, out = [], asked = new Set(ctx.turns);
    if (!m.length) return out;
    for (const u of m.lite[m.length].units) {
      const mine = m.turns.filter((t) => t.side === u.team);
      for (let i = 0; i < mine.length; i++) {
        let n = 0;
        while (i + n < mine.length && idleIn(ctx, mine[i + n], u.uid)) n++;
        if (n < TURNS) { i += n; continue; }
        const turn = mine[i + TURNS - 1], last = mine[i + n - 1], st = m.lite[turn.end], x = E.unitByUid(st, u.uid), unused = mine.slice(i, i + n).map((t) => m.lite[t.end].cmd);
        if (asked.has(turn)) out.push(ctx.moment(this, turn, turn.end, u.uid, { units: [u.uid], hexes: [x.hex], turns: n, from_turn: mine[i].turn, to_turn: last.turn, unused,
          text: `${x.id} (${x.hex}) did nothing on turns ${mine[i].turn} to ${last.turn} (${n} in a row) with ${unused.map((c) => E.fmt(c)).join(", ")} Command unused` }));
        i += n;
      }
    }
    return out;
  },
  /** For the exam: the two idle turns before are in the record, so the question came up if the unit saw the turn's end. */
  arose(ctx, turn, subject) { return ctx.E.unitByUid(ctx.m.lite[turn.end], subject).hp > 0; }
};
