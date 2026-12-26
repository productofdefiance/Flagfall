// wounded_reach (Brief 065): a unit ends its side's turn where one enemy could remove it next turn on an average roll,
// though it had a legal move to a hex where none could.
"use strict";
const { bestRemoval, after } = require("../chances.js");

/** The enemies that could each remove `uid` alone in the side-turn that begins at `st`, on an average roll. */
function dangers(E, st, uid) {
  const t = E.unitByUid(st, uid), out = [];
  if (st.phase !== "play" || t.hp <= 0) return out;
  for (const e of E.alive(st)) { if (e.team === t.team) continue; const r = bestRemoval(st, e, t, { min: 1, average: true }); if (r) out.push(Object.assign({ unit: e.uid }, r)); }
  return out;
}
/** `st` (the end of a side-turn) with `uid` on `hex` instead, unbraced, then the turn ended. */
function insteadAt(E, st, uid, hex) {
  const s = E.cloneLite(st), u = E.unitByUid(s, uid);
  if (E.isHolder(st, u)) { u.hp = E.hpShown(st, u); s.pole[u.team] = s.rs.game.poleHP - E.flagShown(st, u.team); }   // it leaves its flag with its share
  u.hex = hex; u.braced = false;
  return after(s, [{ type: "end" }], 0);
}
/** A move this side-turn to a hex where no single enemy could remove it: { hex, step, still }, or null. `still`: the
    move was open at the turn's end, so it would have cost nothing the unit did. */
function safeMove(ctx, turn, uid) {
  const { E, m } = ctx, end = m.lite[turn.end], here = E.unitByUid(end, uid).hex, taken = new Set(E.alive(end).map((x) => x.hex)), first = new Map();
  for (let step = turn.end; step >= turn.start; step--) {   // the latest step that offers each hex
    const st = m.lite[step], u = E.unitByUid(st, uid);
    if (u.done || u.hp <= 0) continue;
    for (const h in E.reachMap(st, u)) if (h !== here && !taken.has(h) && !first.has(h)) first.set(h, step);
  }
  const G = E.fieldOf(end), foes = E.alive(end).filter((x) => x.team !== turn.side), far = (h) => Math.min(...foes.map((f) => G.dist(f.hex, h)));
  const hexes = [...first].map(([hex, step]) => ({ hex, step, still: step === turn.end, far: far(hex) })).sort((a, b) => (b.still - a.still) || (b.far - a.far));
  for (const x of hexes) { const s = insteadAt(E, end, uid, x.hex); if (s && !dangers(E, s, uid).length) return { hex: x.hex, step: x.step, still: x.still }; }
  return null;
}

module.exports = {
  id: "wounded_reach", version: 1,
  about: "A unit ends its side's turn where one enemy could remove it next turn on an average roll, and it had a legal move to a hex where none could. Says what then happened.",
  find(ctx) {
    const { E, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      if (!turn.ended) continue;
      const end = m.lite[turn.end], st = m.lite[turn.end + 1], next = m.turns[turn.index + 1];
      if (st.phase !== "play") continue;
      for (const u of E.alive(end)) {
        if (u.team !== turn.side) continue;
        const by = dangers(E, st, u.uid);
        if (!by.length) continue;
        const safe = safeMove(ctx, turn, u.uid);
        if (!safe) continue;
        const later = E.unitByUid(m.lite[next.end], u.uid), over = next.ended || m.result;
        const lost = E.effHp(end, u) - (later.hp > 0 ? E.effHp(m.lite[next.end], later) : 0);
        const result = later.hp <= 0 ? "removed" : !over ? null : lost > 0.01 ? `lost ${E.fmt(lost)} HP` : "not touched";
        out.push(ctx.moment(this, turn, turn.end, u.uid, { units: [u.uid].concat(by.map((x) => x.unit)), hexes: [u.hex, safe.hex], by, safe, braced: !!u.braced, holder: E.isHolder(end, u), result,
          text: `${u.id} (${u.hex}, HP ${E.fmt(E.effHp(end, u))}${u.braced ? ", braced" : ""}${E.isHolder(end, u) ? ", holding the flag" : ""}) could be removed by ${by.map((x) => E.unitByUid(st, x.unit).id).join(" or ")} on an average roll; ${safe.hex} was safe${safe.still ? " and still open" : ""}${result ? `; ${result} next turn` : ""}` }));
      }
    }
    return out;
  },
  /** For the exam: the question came up if the unit was still standing at the turn's end. */
  arose(ctx, turn, subject) { return ctx.E.unitByUid(ctx.m.lite[turn.end], subject).hp > 0; }
};
