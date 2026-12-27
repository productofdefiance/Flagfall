// The unit scorecard (Brief 065-4): for each side, when each unit fell and to whom, the damage it took and the damage it
// dealt. Every number is read from the engine's states and facts; nothing here judges.
"use strict";
const Core = require("./core.js"), { E } = Core;
const SIDE = { N: "North", S: "South" }, SIDES = ["N", "S"], EPS = 1e-6;
const clean = (x) => Math.round(x * 1e9) / 1e9 || 0;   // drops floating-point dust only
const halves = (x) => E.fmt(Math.round(x * 2 + 1e-6) / 2 || 0);

/** Every hit of step i in the order it landed: { by, to, amount }. `to` null: a pull, which hits the flag alone. */
function hitsOf(m, i) {
  const a = m.actions[i], ev = m.events[i], out = [];
  if (!ev) return out;
  const hit = (by, to, amount) => { if (by && amount) out.push({ by, to, amount }); };
  if (a.type === "pull") hit(a.uid, null, ev.dmg);
  if (a.type === "attack") hit(a.uid, a.target, ev.dmg);
  if (a.type === "special") {   // a ride's hits on the way land before its strike, which the event lists first
    const over = (ev.ride && ev.ride.overHits) || [], hits = ev.hits || [];
    for (const h of over.concat(hits.slice(0, hits.length - over.length))) hit(a.uid, h.uid, h.dmg);
  }
  if (ev.parry) hit(ev.parry.by, a.uid, ev.parry.amount);
  if (ev.quickDraw) hit(ev.quickDraw.by, a.uid, ev.quickDraw.amount);
  if (ev.trample) hit(ev.trample.by, a.uid, ev.trample.amount);
  // Set spear and Pursuit name their own victim: after a Trample's swap it can be the Heavy Cavalry. The one that
  // removed its victim is the last that touched it.
  const late = (ev.spear || []).map((x) => ({ by: x.by.uid || x.by, x })).concat((ev.pursuit || []).map((x) => ({ by: x.by, x })));
  for (const { by, x } of late.filter((y) => !y.x.removed).concat(late.filter((y) => y.x.removed))) hit(by, x.uid, x.amount);
  return out;
}

/** What each unit did and suffered, from the first step to the last. `hits`: every hit in order, { step, by, to (null: a flag
    nobody held), side (whose damage it is), hp, flag, removed }, overkill left out. */
function tally(m) {
  const units = {}, team = {}, landed = [], first = m.lite[0];
  for (const t of SIDES) team[t] = { flag: 0, unattributed: 0 };
  for (const u of first.units) units[u.uid] = { unit: u.uid, id: u.id, card: u.card, team: u.team, hp: u.maxHp, turn_lost: null, by: null, taken: { hp: 0, flag: 0 }, dealt: { hp: 0, flag: 0 }, kills: 0, special: E.specialOf(first, u) ? "unused" : "none", fell: null, held: 0, heldLast: -1 };
  let falls = 0;
  for (let i = 0; i < m.length; i++) {
    const a = m.actions[i], st = m.lite[i], after = m.lite[i + 1], hits = hitsOf(m, i), open = {}, fell = [];
    if (a.type === "warmup" && units[a.uid].special === "unused") units[a.uid].special = "warmed only";
    if (a.type === "special") units[a.uid].special = "fired";
    const flagLost = Object.fromEntries(SIDES.map((t) => [t, E.flagLeft(st, t) - E.flagLeft(after, t)]));
    // A holder walking off its flag rounds the pool they shared: that moves HP between the two and is nobody's damage.
    const leaves = (u) => (a.type === "move" || a.type === "swap") && (u.uid === a.uid || u.uid === a.with) && E.isHolder(st, u);
    const standing = st.units.filter((u) => u.hp > 0);
    for (const u of standing.filter(leaves).concat(standing.filter((x) => !leaves(x)))) {   // in a swap the one leaving first, the one arriving after
      const v = E.unitByUid(after, u.uid), row = units[u.uid], shift = leaves(u) ? u.hp - E.hpShown(st, u) : 0;
      const hp = u.hp - Math.max(v.hp, 0), flag = leaves(u) ? -shift : E.isHolder(st, u) || E.isHolder(after, v) ? flagLost[u.team] : 0;
      row.taken.hp += hp; row.taken.flag += flag; team[u.team].flag += flag; flagLost[u.team] -= flag;
      open[u.uid] = { hp: hp - shift, flag: flag + shift };
      if (v.hp <= 0) fell.push({ row, by: null, order: Infinity });
    }
    for (const t of SIDES) team[t].flag += flagLost[t];   // a flag nobody held: pulls
    for (const [n, h] of hits.entries()) {
      const me = units[h.by], foe = E.foeOf(me.team);
      if (h.to === null) { const v = Math.min(h.amount, flagLost[foe]); me.dealt.flag += v; flagLost[foe] -= v; if (v > EPS) landed.push({ step: i, by: h.by, to: null, side: foe, hp: 0, flag: v, removed: false }); continue; }
      const o = open[h.to], all = o ? o.hp + o.flag : 0;
      if (all <= EPS) continue;
      const share = Math.min(h.amount, all) / all;   // overkill isn't counted; a holder and its flag share each hit
      const rec = { step: i, by: h.by, to: h.to, side: units[h.to].team, hp: o.hp * share, flag: o.flag * share, removed: false };
      landed.push(rec); me.dealt.hp += rec.hp; me.dealt.flag += rec.flag;
      o.hp -= o.hp * share; o.flag -= o.flag * share;
      const f = fell.find((x) => x.row.unit === h.to);
      if (f) { f.by = h.by; f.order = n; f.hit = rec; }
    }
    for (const t of SIDES) team[t].unattributed += flagLost[t];
    for (const id in open) team[units[id].team].unattributed += open[id].hp + open[id].flag;
    for (const f of fell.sort((x, y) => (x.order === y.order ? 0 : x.order - y.order))) {
      f.row.turn_lost = st.turn; f.row.by = f.by; f.row.fell = falls++;
      if (f.by) { units[f.by].kills++; f.hit.removed = true; }
    }
  }
  // Who stood on its own flag as each side-turn ended (the one the match ended in included).
  for (const t of m.turns) if (t.ended || m.result) for (const s of SIDES) { const u = E.holderOf(m.lite[t.end], s); if (u) { units[u.uid].held++; units[u.uid].heldLast = t.index; } }
  return { units: Object.values(units), team, hits: landed };
}

/** How the match ended, for one side. */
function ending(r, t) {
  if (!r) return "unfinished";
  const how = r.how.replace(/beings/g, "units"), limit = /^turn limit/.test(how), rest = how.replace(/^turn limit, /, "");
  if (!r.winner) return limit ? "drew at the turn limit" : `drew, ${how.replace(/, draw$/, "")}`;
  const v = r.winner === t ? "won" : "lost";
  return limit ? `${v} at the turn limit (${rest})` : `${v} by ${how}`;
}

/** { order: the sides, winner first, N: card, S: card }, numbers exact. `t`: the match's tally, when already made. */
function scorecard(m, t0) {
  const { units, team } = t0 || tally(m), keeper = m.lite[0].units.filter((u) => u.fk).map((u) => u.uid), won = m.result && m.result.winner;
  const out = { order: won === "S" ? ["S", "N"] : ["N", "S"] };
  for (const t of SIDES) {
    const mine = units.filter((u) => u.team === t);
    const holder = mine.find((u) => keeper.includes(u.unit)) || mine.filter((u) => u.held).sort((a, b) => (b.held - a.held) || (b.heldLast - a.heldLast))[0] || null;
    mine.sort((a, b) => (a.fell === null ? 1 : 0) - (b.fell === null ? 1 : 0) || (a.fell === null ? clean(b.taken.hp + b.taken.flag - a.taken.hp - a.taken.flag) : a.fell - b.fell));
    const sum = (fn) => clean(mine.reduce((a, u) => a + fn(u), 0));
    out[t] = { side: t, player: Core.who(m, t), ending: ending(m.result, t),
      rows: mine.map((u) => ({ unit: u.unit, id: u.id, card: u.card, hp: u.hp, turn_lost: u.turn_lost, by: u.by, held_flag: u === holder, turns_held: u.held, damage_taken: { hp: clean(u.taken.hp), flag: clean(u.taken.flag) }, damage_dealt: { hp: clean(u.dealt.hp), flag: clean(u.dealt.flag) }, kills: u.kills, special: u.special })),
      total: { lost: mine.filter((u) => u.turn_lost !== null).length, damage_taken: { hp: sum((u) => u.taken.hp), flag: clean(team[t].flag) }, damage_dealt: { hp: sum((u) => u.dealt.hp), flag: sum((u) => u.dealt.flag) }, kills: sum((u) => u.kills), unattributed: Math.abs(team[t].unattributed) < EPS ? 0 : clean(team[t].unattributed) } };
  }
  return out;
}

const HEAD = ["Unit", "Turn lost", "By", "Damage taken", "Damage dealt (kills)"];
/** Both tables as text (Markdown that also lines up as plain text). */
function printScorecard(d) {
  const id = (uid) => uid.slice(2), out = [];
  const flag = (x) => (halves(x) === "0" ? "" : ` + flag ${halves(x)}`), dealt = (x, k) => `${halves(x.hp + x.flag)} (${k})`;
  for (const t of d.order) {
    const c = d[t], b = (x) => (x ? `**${x}**` : "");
    const rows = c.rows.map((r) => [r.id + (r.held_flag ? " ⚑" : ""), r.turn_lost === null ? "–" : String(r.turn_lost), r.by ? id(r.by) : "–", `${halves(r.damage_taken.hp)}/${E.fmt(r.hp)}${flag(r.damage_taken.flag)}`, dealt(r.damage_dealt, r.kills) + (r.special === "fired" ? "*" : "")]);
    rows.push(["Total", `${c.total.lost} lost`, "", halves(c.total.damage_taken.hp) + flag(c.total.damage_taken.flag), dealt(c.total.damage_dealt, c.total.kills)].map(b));
    const w = HEAD.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length))), line = (r) => `| ${r.map((x, i) => x.padEnd(w[i])).join(" | ")} |`;
    out.push(`${SIDE[t]} (${c.player}): ${c.ending}, ${c.total.lost} lost`, "", line(HEAD), `|${w.map((n) => "-".repeat(n + 2)).join("|")}|`, ...rows.map(line), "");
  }
  out.push("* special fired · ⚑ held the flag · damage dealt includes the flag");
  return out.join("\n");
}

module.exports = { SIDE, SIDES, EPS, clean, halves, tally, scorecard, printScorecard };
