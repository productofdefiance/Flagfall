// The trades of a match (Brief 065-3), as the Editor defined them: one unit over two turns, what it deals by its own actions on
// its side's turn and what it takes in the enemy's next turn. Both above 0, and at least one unit removed by those hits.
// Trades that share a hit are one row, so each hit counts once. It states what happened and never judges it.
"use strict";
const Core = require("./core.js"), { E } = Core, { SIDE, SIDES, EPS, clean, halves, tally } = require("./scorecard.js");

const sum = (hits) => ({ hp: clean(hits.reduce((a, h) => a + h.hp, 0)), flag: clean(hits.reduce((a, h) => a + h.flag, 0)) });
const some = (hits) => hits.reduce((a, h) => a + h.hp + h.flag, 0) > EPS;
/** The hits `uid` dealt to the enemy by its own actions in a side-turn (its answers in the enemy's turn are not actions). */
const ownHits = (m, hits, turn, uid) => hits.filter((h) => h.step >= turn.start && h.step < turn.end && h.by === uid && m.actions[h.step].uid === uid && h.side !== turn.side);
/** Did `uid` deal damage by its own actions in this side-turn? (The exam's `traded`.) */
const dealtIn = (m, turn, uid) => some(ownHits(m, tally(m).hits, turn, uid));

/** Every trade: { unit, side, turn, hits (the ones it is made of, dealt first), dealt, took }. */
function find(m, hits) {
  const out = [];
  for (const turn of m.turns) {
    const next = m.turns[turn.index + 1];
    if (!turn.ended || !next) continue;   // the match ended first: never answered
    const reply = hits.filter((h) => h.step >= next.start && h.step < next.end);
    for (const u of m.lite[turn.start].units) {
      if (u.team !== turn.side) continue;
      const dealt = ownHits(m, hits, turn, u.uid), took = reply.filter((h) => h.to === u.uid);
      if (!some(dealt) || !some(took) || !dealt.concat(took).some((h) => h.removed)) continue;
      out.push({ unit: u.uid, side: turn.side, turn: turn.turn, hits: dealt.concat(took), dealt: sum(dealt), took: sum(took) });
    }
  }
  return out;
}
/** Trades that share a hit, together, and so on through the chain. */
function join(list) {
  let groups = [];
  for (const t of list) {
    const near = groups.filter((g) => g.some((x) => x.hits.some((h) => t.hits.includes(h))));
    groups = groups.filter((g) => !near.includes(g)).concat([near.flat().concat([t])]);
  }
  return groups;
}

/** { left, right, heads, rows, total, outside }, numbers exact. A row: { turns: [first, last], N, S: { hp, flag, lost }, trades }. */
function trades(m, t0) {
  const { units, hits } = t0 || tally(m), human = SIDES.filter((t) => Core.who(m, t) === "human"), you = human.length === 1 ? human[0] : null;
  const left = you || "S", right = E.foeOf(left), when = (h) => Core.turnAt(m, h.step).turn;
  const rows = join(find(m, hits)).map((g) => {
    const mine = hits.filter((h) => g.some((t) => t.hits.includes(h))), row = { turns: [when(mine[0]), when(mine[mine.length - 1])], step: mine[0].step, first: hits.indexOf(mine[0]) };
    for (const t of SIDES) row[t] = Object.assign(sum(mine.filter((h) => h.side === t)), { lost: mine.filter((h) => h.side === t && h.removed).map((h) => h.to) });
    return Object.assign(row, { hits: mine.length, trades: g.map(({ unit, side, turn, dealt, took }) => ({ unit, side, turn, dealt, took })) });
  }).sort((a, b) => a.first - b.first).map(({ first, ...r }) => r);
  const total = {}, inRow = new Set(rows.flatMap((r) => r.N.lost.concat(r.S.lost)));
  for (const t of SIDES) total[t] = { hp: clean(rows.reduce((a, r) => a + r[t].hp, 0)), flag: clean(rows.reduce((a, r) => a + r[t].flag, 0)), lost: rows.reduce((a, r) => a + r[t].lost.length, 0) };
  const outside = units.filter((u) => u.fell !== null && !inRow.has(u.unit)).sort((a, b) => a.fell - b.fell).map((u) => ({ unit: u.unit, side: u.team, turn: u.turn_lost }));
  return { left, right, heads: { [left]: you ? "You" : SIDE[left], [right]: you ? "Bot" : SIDE[right] }, rows, total, outside };
}

/** The table as text (Markdown that also lines up as plain text). */
function printTrades(d) {
  const L = d.left, R = d.right, b = (x) => (x ? `**${x}**` : ""), names = (l) => b(l.map((id) => id.slice(2)).join(", ")), n = (k) => `${k} unit${k === 1 ? "" : "s"}`;
  const hp = (x) => halves(x.hp) + (halves(x.flag) === "0" ? "" : ` + flag ${halves(x.flag)}`), out = [];
  if (!d.rows.length) out.push("No trades.");
  else {
    const rows = [[`${d.heads[L]} lost`, "HP", "Turn", "HP", `${d.heads[R]} lost`]].concat(d.rows.map((r) => [names(r[L].lost), hp(r[L]), r.turns[0] === r.turns[1] ? String(r.turns[0]) : r.turns.join("–"), hp(r[R]), names(r[R].lost)]),
      [[n(d.total[L].lost), hp(d.total[L]), "Total", hp(d.total[R]), n(d.total[R].lost)].map(b)]);
    const w = rows[0].map((_, i) => Math.max(5, ...rows.map((r) => r[i].length))), mid = (x, k) => x.padStart(x.length + Math.floor((k - x.length) / 2)).padEnd(k);
    const lines = rows.map((r) => `| ${r.map((x, i) => (i < 2 ? x.padStart(w[i]) : i === 2 ? mid(x, w[i]) : x.padEnd(w[i]))).join(" | ")} |`);
    lines.splice(1, 0, `|${w.map((k, i) => (i < 2 ? "-".repeat(k + 1) + ":" : i === 2 ? `:${"-".repeat(k)}:` : `:${"-".repeat(k + 1)}`)).join("|")}|`);
    out.push(...lines, "");
  }
  const by = [L, R].map((t) => [t, d.outside.filter((x) => x.side === t)]).filter(([, l]) => l.length);
  out.push(`Lost outside a trade: ${by.map(([t, l]) => `${d.heads[t]}: ${l.map((x) => `${x.unit.slice(2)} (turn ${x.turn})`).join(", ")}`).join(" · ") || "none"}`);
  return out.join("\n");
}

module.exports = { find, join, trades, printTrades, dealtIn };
