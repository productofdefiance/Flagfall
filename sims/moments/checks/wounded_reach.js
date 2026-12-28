// wounded_reach (Briefs 065 and 065-2): a unit ends its side's turn where one enemy could remove it next turn on an average
// roll, though it could have been safe at no cost: a safe hex was still open at the turn's end, or all it did was move.
// One that did something first (an attack, a special, a warm-up, a brace) and had no safe hex left is marked `aside`.
"use strict";
const { bestRemoval, otherHexes, insteadAt } = require("../chances.js");

/** The enemies that could each remove `uid` alone in the side-turn that begins at `st`, on an average roll. */
function dangers(E, st, uid) {
  const t = E.unitByUid(st, uid), out = [];
  if (st.phase !== "play" || t.hp <= 0) return out;
  for (const e of E.alive(st)) { if (e.team === t.team) continue; const r = bestRemoval(st, e, t, { min: 1, average: true }); if (r) out.push(Object.assign({ unit: e.uid }, r)); }
  return out;
}
/** The best move this side-turn to a hex where no single enemy could remove it: { hex, step, still }, or null. */
function safeMove(ctx, turn, uid) {
  const { E, m } = ctx, end = m.lite[turn.end];
  for (const x of otherHexes(m, turn, uid)) { const s = insteadAt(end, uid, x.hex); if (s && !dangers(E, s, uid).length) return { hex: x.hex, step: x.step, still: x.still }; }
  return null;
}
/** What `uid` did in the side-turn: "acted" (attacked, pulled, fired, warmed up or braced), "moved" (only moves, swaps or
    ending its turn) or "nothing". */
function did(ctx, turn, uid) {
  const mine = ctx.m.actions.slice(turn.start, turn.end).filter((a) => a.uid === uid || a.with === uid);
  return mine.some((a) => !["move", "swap", "done"].includes(a.type)) ? "acted" : mine.some((a) => a.type !== "done") ? "moved" : "nothing";
}

module.exports = {
  id: "wounded_reach", version: 2,
  about: "A unit ends its side's turn where one enemy could remove it next turn on an average roll, and a hex where none could was still open at the turn's end, or it only moved (or did nothing) that turn. Not a flag holder. Says which, and what then happened. A unit that attacked, fired, warmed up or braced and had no safe hex left is counted apart (--all).",
  find(ctx) {
    const { E, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      if (!turn.ended) continue;
      const end = m.lite[turn.end], st = m.lite[turn.end + 1], next = m.turns[turn.index + 1];
      if (st.phase !== "play") continue;
      for (const u of E.alive(end)) {
        if (u.team !== turn.side || E.isHolder(end, u)) continue;
        const by = dangers(E, st, u.uid);
        if (!by.length) continue;
        const safe = safeMove(ctx, turn, u.uid);
        if (!safe) continue;
        const what = did(ctx, turn, u.uid), aside = !safe.still && what === "acted";
        if (aside && !ctx.all) continue;
        const later = E.unitByUid(m.lite[next.end], u.uid), over = next.ended || m.result;
        const lost = E.effHp(end, u) - (later.hp > 0 ? E.effHp(m.lite[next.end], later) : 0);
        const result = later.hp <= 0 ? "removed" : !over ? null : lost > 0.01 ? `lost ${E.fmt(lost)} HP` : "not touched";
        out.push(ctx.moment(this, turn, turn.end, u.uid, { units: [u.uid].concat(by.map((x) => x.unit)), hexes: [u.hex, safe.hex], by, safe, braced: !!u.braced, why: safe.still ? "open" : what, aside, result,
          text: `${u.id} (${u.hex}, HP ${E.fmt(E.effHp(end, u))}${u.braced ? ", braced" : ""}) could be removed by ${by.map((x) => E.unitByUid(st, x.unit).id).join(" or ")} on an average roll; ${safe.hex} was safe${safe.still ? " and still open" : { moved: ", and all it did was move", nothing: " earlier in the turn, and it did nothing", acted: ", but it acted instead" }[what]}${result ? `; ${result} next turn` : ""}` }));
      }
    }
    return out;
  },
  /** For the exam: the question came up if the unit was still standing at the turn's end. */
  arose(ctx, turn, subject) { return ctx.E.unitByUid(ctx.m.lite[turn.end], subject).hp > 0; }
};
