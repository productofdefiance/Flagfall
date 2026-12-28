// A match record as a scorecard (Brief 065-4), its trades (065-3), a story and a list of flagged moments (Brief 065).
// node sims/moments/report.js <record.json | folder> [--json <file>] [--note "<text>"] [--compact <file>] [--deep 5S,7S] [--games <n>] [--cores <n>] [--all]
// The report finds facts; whoever reads it judges them. Human records are private: this only writes where it is told to.
"use strict";
const fs = require("fs"), path = require("path");
const Core = require("./core.js"), { CHECKS, versions, context, moments, hindsight, byId } = require("./checks.js"), { sideTotal } = require("./chances.js"), { tally, scorecard, printScorecard } = require("./scorecard.js"), { trades, printTrades } = require("./trades.js");
const { E, W } = Core;
const SIDE = { N: "North", S: "South" }, SIDES = ["N", "S"], f = (x) => E.fmt(x);
const DEEP_GAMES = 40;

// ---------- What happened ----------
/** What one step did: { by, damage (to the enemy side), took, reactions: [{ card, amount, removed }], removed: [uids] }. */
function effect(m, i) {
  const a = m.actions[i], st = m.lite[i], after = m.lite[i + 1], side = st.toMove, foe = E.foeOf(side), ev = m.events[i];
  const loss = (t) => Math.max(0, sideTotal(st, t) - sideTotal(after, t));
  const removed = st.units.filter((u) => u.hp > 0 && E.unitByUid(after, u.uid).hp <= 0).map((u) => u.uid);
  const reactions = [], add = (x) => { if (x && x.by && x.amount) reactions.push({ card: E.unitByUid(st, x.by).card, unit: x.by, amount: x.amount, removed: x.removed ? [x.uid || a.uid] : [] }); };
  if (ev) { add(ev.parry); add(ev.quickDraw); add(ev.trample); for (const x of ev.pursuit || []) add(x); for (const x of ev.spear || []) add({ by: x.by.uid, amount: x.amount, removed: x.removed, uid: x.uid }); }
  return { by: a.uid || null, side, damage: loss(foe), took: loss(side), reactions, removed };
}
/** One action in a few words. */
function words(m, i) {
  const a = m.actions[i], st = m.lite[i], ev = m.events[i] || {}, u = a.uid && E.unitByUid(st, a.uid), x = effect(m, i);
  const hit = (t) => `${t.id} ${f(t.dmg)} (${f(t.hpBefore)}→${f(t.hpAfter)}${t.removed ? ", removed" : ""})`;
  const took = x.took > 0.01 ? `, takes ${f(x.took)}${x.reactions.length ? ` from ${[...new Set(x.reactions.map((r) => E.unitByUid(st, r.unit).id))].join(" and ")}` : ""}${x.removed.includes(a.uid) ? ", removed" : ""}` : "";
  switch (a.type) {
    case "move": return `${u.id} ${ev.evading ? "evades " : ""}${u.hex}→${E.unitByUid(m.lite[i + 1], a.uid).hex}${took}`;
    case "swap": return `${u.id} and ${E.unitByUid(st, a.with).id} swap${took}`;
    case "attack": return `${u.id} attacks ${(ev.targets || []).map(hit).join(", ")} on ${a.die}${took}`;
    case "pull": return `${u.id} pulls ${f(ev.dmg || 0)} on ${a.die}`;
    case "brace": return `${u.id} braces`;
    case "warmup": return `${u.id} warms ${ev.special}`;
    case "special": return `${u.id} fires ${ev.special}: ${(ev.targets || []).map(hit).join(", ")}${took}`;
    case "done": return `${u.id} ends`;
    case "surrender": return "surrenders";
    default: return null;
  }
}
/** Each side's HP left: its units' (a holder shows its share of the pool) and its flag's. */
const left = (st) => Object.fromEntries(SIDES.map((t) => [t, { units: E.alive(st).filter((u) => u.team === t).reduce((a, u) => a + E.hpShown(st, u), 0), flag: Math.max(0, E.flagShown(st, t)), standing: E.alive(st).filter((u) => u.team === t).length }]));

function story(m) {
  return m.turns.filter((t) => t.ended || t.end > t.start).map((t) => {
    const st = m.lite[t.end], out = { turn: t.turn, side: t.side, step: t.start, command: m.lite[t.start].cmd, command_left: st.cmd, ended: t.ended, damage: 0, took: 0, removed: [], actions: [], left: left(st) };
    for (let i = t.start; i < t.end; i++) { const x = effect(m, i), w = words(m, i); out.damage += x.damage; out.took += x.took; out.removed.push(...x.removed); if (w) out.actions.push(w); }
    return out;
  });
}
function counts(m) {
  const blank = () => ({ damage: {}, removals: {}, lost: 0, warmed: 0, fired: 0, lapsed: 0, braces: 0, command_unused: 0, turns: 0, luck: null }), out = { N: blank(), S: blank() };
  const inc = (o, k, v) => { if (v) o[k] = Math.round(((o[k] || 0) + v) * 100) / 100; };
  for (const t of m.turns) {
    const me = out[t.side], foe = out[E.foeOf(t.side)];
    for (let i = t.start; i < t.end; i++) {
      const a = m.actions[i], x = effect(m, i), st = m.lite[i], u = a.uid && E.unitByUid(st, a.uid);
      if (u) {
        inc(me.damage, u.card, x.damage);
        inc(me.removals, u.card, x.removed.filter((id) => E.unitByUid(st, id).team !== t.side).length);
      }
      let open = x.took;   // what the acting side lost, to the enemies that reacted
      for (const r of x.reactions) { const v = Math.min(open, r.amount); open -= v; inc(foe.damage, r.card, v); inc(foe.removals, r.card, r.removed.length); }
      for (const id of x.removed) out[E.unitByUid(st, id).team].lost++;
      if (a.type === "warmup") { me.warmed++; if (u.sp === "charged") me.lapsed++; }   // warmed again instead of fired
      if (a.type === "special") me.fired++;
      if (a.type === "brace") me.braces++;
    }
    if (t.ended) { const st = m.lite[t.end]; me.turns++; me.command_unused += st.cmd; me.lapsed += E.alive(st).filter((u) => u.team === t.side && u.sp === "charged").length; }
  }
  const luck = byId("luck").sides(context(m));
  for (const t of SIDES) out[t].luck = luck[t];
  return out;
}

/** missed_kill's marks: plain, swap (one that is a holder too counts here) or holder. */
const markOf = (x) => (x.swap ? "swap" : x.holder ? "holder" : "plain");
/** The moments in the order the report lists them: by side-turn, the marked missed kills last in each, then by step. */
const listed = (m, list) => list.map((x) => [Core.turnAt(m, x.step).index, x.swap || x.holder ? 1 : 0, x]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2].step - b[2].step)).map((x) => x[2]);
/** What the checks count apart from their moments. */
const apart = (d) => ({ missed_kill_swap: d.moments.filter((x) => x.check === "missed_kill" && markOf(x) === "swap").length, missed_kill_holder: d.moments.filter((x) => x.check === "missed_kill" && markOf(x) === "holder").length, wounded_reach_acted: d.aside.length, warm_not_flagged: d.hindsight.length });

const boardVersion = () => { try { return require("../../board/version.js").game || null; } catch (e) { return null; } };
/** Everything the report prints, as data. */
function analyse(m, note) {
  const rec = m.record, times = {}, every = moments(m, null, times, true), main = every.filter((x) => !x.aside);
  const squads = Object.fromEntries(SIDES.map((t) => [t, m.lite[0].units.filter((u) => u.team === t).map((u) => u.card)])), dice = Core.draws(m), sums = tally(m);
  return { kind: "moments-report", match: m.hash, game: rec.game || null, tools: boardVersion(), rules: rec.ruleset.id, format: rec.opts.format || null, brains: { N: Core.who(m, "N"), S: Core.who(m, "S") }, checks: versions(),
    note: note || rec.note || null, replay: { ok: true, steps: m.length, result: m.result, unfinished: m.unfinished, dice: dice.ok ? "follow the seed" : `can't be given again: ${dice.why}` },
    first: rec.opts.first || "N", squads, scorecard: scorecard(m, sums), trades: trades(m, sums), story: story(m), moments: listed(m, main), aside: every.filter((x) => x.aside), hindsight: hindsight(m, main), counts: counts(m), times };
}
const resultText = (r) => (!r ? "unfinished" : r.winner ? `${SIDE[r.winner]} wins, ${r.how}` : `draw, ${r.how}`);
const table = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${f(v)}`).join(", ") || "none";
function print(d, all) {
  const out = [], say = (x) => out.push(x === undefined ? "" : x);
  if (d.note) say(`Note: ${d.note}\n`);
  say(`Replay: ${d.replay.ok ? `OK, ${d.replay.steps} steps, ${resultText(d.replay.result)}` : d.replay.error}. Dice: ${d.replay.dice}.`);
  say(`Match ${d.match} · rules ${d.rules} · ${d.format || "no format"} · played on ${d.game || "an unnamed version"} · ${SIDE[d.first]} first`);
  for (const t of SIDES) say(`${SIDE[t]}: ${d.brains[t]} · ${d.squads[t].join(" ")}`);
  say(`Checks: ${Object.entries(d.checks).map(([k, v]) => `${k} v${v}`).join(", ")}`);
  say("\nSCORECARD");
  say(printScorecard(d.scorecard));
  say("\nTRADES");
  say(printTrades(d.trades));
  say("\nSTORY");
  for (const s of d.story) {
    say(`${s.turn}${s.side} @${s.step}  dealt ${f(s.damage)}, took ${f(s.took)}${s.removed.length ? `, removed ${s.removed.join(" ")}` : ""} · Command ${f(s.command_left)} of ${f(s.command)} left · HP N ${f(s.left.N.units)}+${f(s.left.N.flag)} flag (${s.left.N.standing}), S ${f(s.left.S.units)}+${f(s.left.S.flag)} flag (${s.left.S.standing})`);
    if (s.actions.length) say(`    ${s.actions.join("; ")}`);
  }
  say(`\nMOMENTS (${d.moments.length}; a flagged moment isn't always a mistake)`);
  let key = "";
  for (const x of d.moments) { const k = `${x.turn}${x.side}`; if (k !== key) { key = k; say(`${k} (${d.brains[x.side]})`); } say(`    ${x.address}  ${x.check}: ${x.text}`); }
  const per = CHECKS.map((c) => [c.id, d.moments.filter((x) => x.check === c.id)]), marks = (l) => ["plain", "swap", "holder"].map((k) => `${l.filter((x) => markOf(x) === k).length} ${k}`).join(", ");
  say(`\nPer check: ${per.map(([id, l]) => `${id} ${l.length}${id === "missed_kill" && l.length ? ` (${marks(l)})` : ""}`).join(" · ")}`);
  say(`Left out of wounded_reach: ${d.aside.length} that attacked, fired, warmed up or braced and had no safe hex left${!d.aside.length ? "" : all ? ":" : " (--all lists them)"}`);
  if (all) for (const x of d.aside) say(`    ${x.address}  ${x.turn}${x.side} ${x.text}`);
  say(`Lost to a warm special, not flagged: ${d.hindsight.length} (hindsight; never counted as moments)`);
  for (const x of d.hindsight) say(`    ${x.address}  ${x.turn}${x.side} ${x.text}`);
  say("\nCOUNTS");
  for (const t of SIDES) {
    const c = d.counts[t];
    say(`${SIDE[t]}: damage ${table(c.damage)} · removals ${table(c.removals)} · lost ${c.lost}`);
    say(`    specials warmed ${c.warmed}, fired ${c.fired}, lapsed ${c.lapsed} · braces ${c.braces} · Command unused ${f(c.command_unused)} over ${c.turns} turns · luck ${c.luck.luck > 0 ? "+" : ""}${f(c.luck.luck)} (${f(c.luck.dealt)} dealt by dice, ${f(c.luck.expected)} expected)`);
  }
  return out.join("\n");
}

// ---------- Playing on (--deep) ----------
function job(task) { const p = Core.playOn(task.record, task.step, { dice: "fresh", seed: task.seed }); return p.result; }
/** Plays the match on from the start of each side-turn named, on fresh dice, the record's brains on both sides. */
async function deep(m, names, games, cores) {
  const rng = require("../../board/tests/rng.js"), turns = names.map((n) => { const t = m.turns.find((x) => `${x.turn}${x.side}` === n.toUpperCase()); if (!t) throw new Error(`the match has no side-turn ${n}`); return t; });
  const tasks = turns.flatMap((t) => Array.from({ length: games }, (_, i) => ({ record: m.record, step: t.start, seed: W.seedFrom(rng(`moments:${m.hash}@${t.start}`, i)) })));
  const res = await require("./pool.js").run(__filename, tasks, cores);
  return turns.map((t, k) => {
    const mine = res.slice(k * games, (k + 1) * games), n = (fn) => mine.filter((r) => r && fn(r)).length, limit = (r) => /^(turn limit|double)/.test(r.how);
    const side = (s) => ({ ko: n((r) => r.winner === s && !limit(r)), tiebreak: n((r) => r.winner === s && limit(r)) });
    return { turn: t.turn, side: t.side, address: Core.address(m, t.start), games, wins: side(t.side), losses: side(E.foeOf(t.side)), draws: n((r) => !r.winner) };
  });
}
function printDeep(list) {
  const w = (x) => `${x.ko + x.tiebreak} (${x.ko} KO or TKO, ${x.tiebreak} tiebreak)`;
  return ["\nPLAYED ON", ...list.map((x) => `${x.turn}${x.side} ${x.address}: ${SIDE[x.side]} to move, ${x.games} games: wins ${w(x.wins)}, losses ${w(x.losses)}, draws ${x.draws}`), "bots on both sides: read the direction, not the odds"].join("\n");
}

// ---------- A folder ----------
/** One row per match and totals per check. Report files (--json) in the folder save time while their check versions are
    today's; from any other version the moments are worked out again from the record, or left out without one. */
function folder(dir) {
  const seen = new Map(), reports = [], notes = [], rows = [];
  for (const name of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")); } catch (e) { notes.push(`${name}: skipped, not JSON`); continue; }
    if (j && j.kind === "moments-report") { reports.push({ name, d: j }); continue; }
    const m = Core.load(j);
    if (!m.ok) { notes.push(`${name}: skipped, ${m.error}`); continue; }
    if (seen.has(m.hash)) { notes.push(`${name}: the same match as ${seen.get(m.hash).name}, counted once`); continue; }
    seen.set(m.hash, { name, m });
  }
  const now = JSON.stringify(versions()), ready = new Map();
  for (const { name, d } of reports) {
    if (JSON.stringify(d.checks) === now) { if (!ready.has(d.match)) ready.set(d.match, { name, d }); continue; }
    notes.push(`${name}: made with other check versions, never added to today's: ${seen.has(d.match) ? "recomputed from the record" : "left out (its record isn't here)"}`);
  }
  const row = (name, d) => ({ name, match: d.match, format: d.format || "none", rules: d.rules, brains: d.brains, result: d.replay.result, turns: d.story.length ? d.story[d.story.length - 1].turn : 0, sideTurns: { N: d.counts.N.turns, S: d.counts.S.turns }, moments: d.moments, apart: apart(d) });
  for (const [hash, { name, m }] of seen) rows.push(row(name, ready.has(hash) ? ready.get(hash).d : analyse(m)));
  for (const [hash, { name, d }] of ready) if (!seen.has(hash)) rows.push(row(name, d));
  const totals = {}, also = {}, add = (group, check, n) => { (totals[group] = totals[group] || {})[check] = (totals[group][check] || 0) + n; };
  for (const r of rows) for (const t of SIDES) {
    const who = r.brains[t], groups = ["all", who === "human" ? "human" : "bot"].concat(who === "human" ? [] : [`brain ${who}`], [`format ${r.format}`]);
    for (const g of groups) { add(g, "side_turns", r.sideTurns[t]); for (const c of CHECKS) add(g, c.id, r.moments.filter((x) => x.side === t && x.check === c.id).length); }
  }
  for (const r of rows) for (const [k, n] of Object.entries(r.apart)) also[k] = (also[k] || 0) + n;
  return { kind: "moments-folder", checks: versions(), notes, rows: rows.map((r) => Object.assign({}, r, { moments: Object.fromEntries(CHECKS.map((c) => [c.id, r.moments.filter((x) => x.check === c.id).length])) })), totals, apart: also };
}
function printFolder(d) {
  const ids = CHECKS.map((c) => c.id), grid = (head, rows) => { const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length))); return [head].concat(rows).map((r) => r.map((x, i) => String(x).padEnd(w[i])).join("  ").trimEnd()).join("\n"); };
  const groups = Object.keys(d.totals).sort((a, b) => { const o = ["all", "human", "bot"], k = (x) => (o.includes(x) ? o.indexOf(x) : 3); return (k(a) - k(b)) || (a < b ? -1 : 1); });
  return [`Checks: ${Object.entries(d.checks).map(([k, v]) => `${k} v${v}`).join(", ")}`, ...d.notes, "", grid(["record", "match", "format", "rules", "north", "south", "result", "turns", ...ids], d.rows.map((r) => [r.name, r.match, r.format, r.rules, r.brains.N, r.brains.S, resultText(r.result), r.turns, ...ids.map((i) => r.moments[i])])),
    "", `Totals over ${d.rows.length} match${d.rows.length === 1 ? "" : "es"} (each moment counts for the side whose turn it was)`, grid(["who", "side-turns", ...ids], groups.map((g) => [g, d.totals[g].side_turns, ...ids.map((i) => d.totals[g][i])])),
    "", `Of missed_kill: ${d.apart.missed_kill_swap || 0} swap, ${d.apart.missed_kill_holder || 0} holder, the rest plain. Counted apart: ${d.apart.wounded_reach_acted || 0} left out of wounded_reach (--all, one record at a time), ${d.apart.warm_not_flagged || 0} lost to a warm special, not flagged.`].join("\n");
}

module.exports = { analyse, print, markOf, deep, folder, printFolder, story, counts, job };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), opt = {}, files = [];
  for (let i = 0; i < args.length; i++) { if (args[i] === "--all") opt.all = true; else if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else files.push(args[i]); }
  const unknown = Object.keys(opt).filter((k) => !["json", "note", "compact", "deep", "games", "cores", "all"].includes(k) || opt[k] === undefined);
  if (files.length !== 1 || unknown.length) { console.error(`${unknown.length ? `Not understood: --${unknown.join(", --")}\n` : ""}node sims/moments/report.js <record.json | folder> [--json <file>] [--note "<text>"] [--compact <file>] [--deep 5S,7S] [--games <n>] [--cores <n>] [--all]`); process.exit(2); }
  const save = (file, x, indent) => { fs.writeFileSync(file, JSON.stringify(x, null, indent) + "\n"); console.error(`written: ${file}`); };
  if (fs.statSync(files[0]).isDirectory()) {
    if (opt.compact || opt.deep || opt.note || opt.all) throw new Error("--compact, --deep, --note and --all take one record, not a folder");
    const d = folder(files[0]);
    console.log(printFolder(d));
    if (opt.json) save(opt.json, d, 1);
    return;
  }
  const m = Core.load(JSON.parse(fs.readFileSync(files[0], "utf8")));
  if (!m.ok) { console.error(`Replay: REFUSED. ${m.error}`); process.exit(1); }
  const d = analyse(m, opt.note);
  console.log(print(d, opt.all));
  if (opt.compact) {
    const c = Core.compact(Object.assign({}, m.record, { note: d.note }));
    const back = Core.load(c);
    if (!back.ok || back.hash !== m.hash || JSON.stringify(back.result) !== JSON.stringify(m.result)) throw new Error("the compact copy doesn't replay to the same match: not written");
    save(opt.compact, c);
  }
  if (opt.deep) { d.deep = await deep(m, opt.deep.split(",").map((x) => x.trim()).filter(Boolean), +(opt.games || DEEP_GAMES), +opt.cores || 0); console.log(printDeep(d.deep)); }
  if (opt.json) save(opt.json, d, 1);
})().catch((e) => { console.error(e.message); process.exit(1); });
