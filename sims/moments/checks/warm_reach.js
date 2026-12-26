// warm_reach (Briefs 065 and 065-2): a unit ends its side's turn where the enemy specials already warm could remove it
// together: what each would do to it next turn, added up, is at least its HP.
"use strict";
const { inWarmReach } = require("../../lab/measures.js");   // the reach the lab's specialsafety measure uses
const { specialDamage, otherHexes, insteadAt, EPS } = require("../chances.js");

/** The enemy units with a special warm at the end of `turn`. */
const warmers = (ctx, turn) => { const st = ctx.m.lite[turn.end]; return ctx.E.alive(st).filter((w) => w.team !== turn.side && w.sp === "warm").map((w) => w.uid); };
/** What the specials of `by` could do to `uid` in the side-turn that begins at `st`, added up. */
const total = (E, st, by, uid) => by.reduce((a, w) => { const d = specialDamage(st, E.unitByUid(st, w), uid).get(uid); return a + (d ? d.damage : 0); }, 0);
/** Could `uid` have ended this turn on a hex where they no longer remove it? { hex, step, still } or null. */
function wayOut(ctx, turn, by, uid) {
  const { E, m } = ctx, end = m.lite[turn.end];
  for (const x of otherHexes(m, turn, uid)) {
    const s = insteadAt(end, uid, x.hex);
    if (s && s.phase === "play" && total(E, s, by, uid) < E.effHp(s, E.unitByUid(s, uid)) - EPS) return { hex: x.hex, step: x.step, still: x.still };
  }
  return null;
}
/** What the specials of `by` did to `uid` in `next`: "removed", "hit", "not hit", or null if that turn was never played out. */
function outcome(ctx, next, by, uid) {
  const { E, m } = ctx;
  if (!next) return null;
  let out = next.ended || m.result ? "not hit" : null;
  for (let i = next.start; i < next.end; i++) {
    const a = m.actions[i], ev = m.events[i];
    if (a.type !== "special" || !by.includes(a.uid) || !ev || !(ev.targets || []).some((t) => t.uid === uid)) continue;
    out = E.unitByUid(m.lite[i + 1], uid).hp <= 0 ? "removed" : "hit";
  }
  return out;
}

module.exports = {
  id: "warm_reach", version: 2,
  about: "A unit (not a flag holder) ends its side's turn where the enemy specials already warm could remove it together next turn: each one's damage by the engine, added up, against its HP. Says whether it entered or stayed, whether it could have left, and what those specials did next turn.",
  find(ctx) {
    const { E, Bot, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      if (!turn.ended) continue;
      const end = m.lite[turn.end], st = m.lite[turn.end + 1], warm = warmers(ctx, turn);
      if (!warm.length || st.phase !== "play") continue;
      const does = warm.map((w) => [w, specialDamage(st, E.unitByUid(st, w))]);
      let was = null;
      for (const u of E.alive(end)) {
        if (u.team !== turn.side || E.isHolder(end, u)) continue;
        const specials = does.filter(([, d]) => d.has(u.uid)).map(([w, d]) => { const x = E.unitByUid(st, w); return { unit: w, special: E.specialOf(st, x), hex: x.hex, damage: d.get(u.uid).damage, from: d.get(u.uid).from, actions: d.get(u.uid).actions }; });
        const sum = specials.reduce((a, x) => a + x.damage, 0), hp = E.effHp(st, E.unitByUid(st, u.uid));
        if (!specials.length || sum < hp - EPS) continue;
        was = was || inWarmReach(E, Bot, m.lite[turn.start], turn.side) || new Map();
        // stayed: it hasn't moved, or already stood in some warm special's reach when the turn began
        const by = specials.map((x) => x.unit), how = E.unitByUid(m.lite[turn.start], u.uid).hex === u.hex || was.has(u.uid) ? "stayed" : "entered";
        const leave = wayOut(ctx, turn, by, u.uid), result = outcome(ctx, m.turns[turn.index + 1], by, u.uid);
        out.push(ctx.moment(this, turn, turn.end, u.uid, { units: [u.uid].concat(by), hexes: [u.hex].concat(specials.map((x) => x.hex)), how, specials, total: sum, hp, could_leave: !!leave, leave, braced: !!u.braced, result,
          text: `${u.id} (${u.hex}, HP ${E.fmt(hp)}${u.braced ? ", braced" : ""}) ${how === "stayed" ? "stayed in" : "entered"} reach of warm specials that could remove it: ${specials.map((x) => `${E.unitByUid(st, x.unit).id}'s ${E.specialName(x.special)} (${x.hex}) ${E.fmt(x.damage)}`).join(" + ")}${specials.length > 1 ? ` = ${E.fmt(sum)}` : ""}; ${leave ? `it could have left (${leave.hex}${leave.still ? ", still open" : ""})` : "it had no way out"}${result ? `; ${result} next turn` : ""}` }));
      }
    }
    return out;
  },
  /** For the report only, never the check's count or the exam: units a special warm at the turn's end did remove next turn
      that find() left out (hindsight). */
  hindsight(ctx, found) {
    const { E, m } = ctx, out = [];
    for (const turn of ctx.turns) {
      const next = m.turns[turn.index + 1];
      if (!turn.ended || !next) continue;
      const warm = warmers(ctx, turn);
      for (let i = next.start; i < next.end; i++) {
        const a = m.actions[i];
        if (a.type !== "special" || !warm.includes(a.uid)) continue;
        for (const x of ((m.events[i] || {}).targets || [])) {
          const u = E.unitByUid(m.lite[i], x.uid);
          if (u.team !== turn.side || u.hp <= 0 || E.unitByUid(m.lite[i + 1], x.uid).hp > 0) continue;
          if (found.some((f) => f.check === this.id && f.step === turn.end && f.subject === x.uid) || out.some((f) => f.step === turn.end && f.subject === x.uid)) continue;
          const then = E.unitByUid(m.lite[turn.end], x.uid);
          out.push(ctx.moment(this, turn, turn.end, x.uid, { units: [x.uid, a.uid], hexes: [then.hex], hindsight: true,
            text: `${u.id} (${then.hex}, HP ${E.fmt(E.effHp(m.lite[turn.end], then))}) was removed next turn by ${E.unitByUid(m.lite[i], a.uid).id}'s warm ${E.specialName(E.specialOf(m.lite[i], E.unitByUid(m.lite[i], a.uid)))}, on its last ${E.fmt(E.effHp(m.lite[i], u))} HP` }));
        }
      }
    }
    return out;
  },
  /** For the exam: the special is warm from the turn's start, so the question came up if the unit saw the turn's end. */
  arose(ctx, turn, subject) { const u = ctx.E.unitByUid(ctx.m.lite[turn.end], subject); return u.hp > 0; }
};
