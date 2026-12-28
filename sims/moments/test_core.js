// @test job=rules quick=yes release=yes night=no
// The match-moments core (Brief 065): opening a record at any step, playing on, compact copies, altered records, folders.
// Every match here is computer-only: the exam's bank, and two played on the spot.
// node sims/moments/test_core.js
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const ROOT = path.join(__dirname, "..", ".."), Core = require("./core.js"), { E, W } = Core;
const { readBank, sit } = require("./exam.js"), { folder, analyse, print, printFolder } = require("./report.js");
let fails = 0;
const ok = (c, m) => { console.log(c ? "  ok:" : "FAIL:", m); if (!c) fails++; };
const J = JSON.stringify, full = (st) => J(st) + J(st.events);
const bank = readBank(path.join(__dirname, "bank"));
const shortest = (format) => bank.map((x) => x.record).filter((r) => r.opts.format === format).sort((a, b) => a.actions.length - b.actions.length)[0];
const played = (spec) => { const { m, st } = W.playOut(Object.assign({ mixN: "default", mixS: "default" }, spec)); return { ruleset: m.rs, opts: m.opts, brains: m.brains, started: "x", uiTrail: ["x"], botMoves: ["x"], actions: st.actions, result: st.result }; };

// 1. open() at every step, forwards and backwards, against the state reached by playing it.
for (const format of ["blitz5", "std7", "s9", "s13"]) {
  const m = Core.load(shortest(format)), st = E.newMatch(m.record.ruleset, m.record.opts), want = [full(st)];
  for (const a of m.actions) { E.act(st, a, () => a.die); want.push(full(st)); }
  let up = 0, down = 0;
  for (let s = 0; s <= m.length; s++) if (full(Core.open(m, s)) !== want[s]) up++;
  for (let s = m.length; s >= 0; s--) if (full(Core.open(m, s)) !== want[s]) down++;
  ok(m.ok && !up && !down, `${format}: open() equals playing it at all ${m.length + 1} steps, forwards and back`);
}
{ const m = Core.load(shortest("blitz5")), a = Core.open(m, 20); a.units[0].hp = -5; a.log.length = 0; ok(Core.open(m, 20).units[0].hp !== -5 && Core.open(m, 20).log.length, "changing an opened state changes nothing else"); }

// 2. Playing on with the same dice from every side-turn start gives the match again. One side-turn is played from each
// start; each ends exactly where the next begins, so together they are the whole match. Then to the end, from the middle.
for (const [name, rec] of [["blitz5 (bank)", shortest("blitz5")], ["7v7 (bank)", shortest("std7")], ["the noisy Easy brain", played({ rules: "v3.15", format: "blitz5", n: "easy", s: "standard", seed: "TEST-0651", first: "coin" })]]) {
  const m = Core.load(rec), before = J(m.record); let bad = 0;
  for (const t of m.turns) if (J(Core.playOn(m, t.start, { turns: 1 }).actions) !== J(m.actions.slice(0, t.ended ? t.end + 1 : t.end))) bad++;
  ok(!bad, `${name}: the same dice from each of ${m.turns.length} side-turn starts play the same side-turn`);
  const t = m.turns[m.turns.length >> 1];
  for (const step of [0, 1, t.start]) { const p = Core.playOn(m, step); ok(J(p.actions) === J(m.actions) && J(p.result) === J(m.result), `${name}: from step ${step} to the end is the same match`); }
  ok(J(m.record) === before, `${name}: the record is unchanged by playing on`);
}
{
  const m = Core.load(shortest("blitz5")), t = m.turns.find((x) => x.end - x.start > 2);
  ok(Core.turnStart(m, t.start + 2) === t.start && Core.turnStart(m, t.end) === t.start && Core.turnStart(m, 1) === 0, "turnStart() finds where the side-turn began");
  const mid = Core.playOn(m, t.start + 2, { dice: "fresh", seed: "A", turns: 1 }), start = Core.playOn(m, t.start, { dice: "fresh", seed: "A", turns: 1 });
  ok(mid.midTurn && !start.midTurn, "playing on from inside a side-turn is labelled midTurn");
  const a = Core.parseAddress(Core.address(m, 7));
  ok(a.match === W.actionsHash(m.actions) && a.step === 7, "an address reads back");
  let e = null; try { Core.parseAddress("7"); } catch (x) { e = x; } ok(e, "a bad address is refused");
  const raw = J(bank[0]); sit(bank[0], "brain5"); ok(J(bank[0]) === raw, "the exam leaves its item and record unchanged");
}

// 3. Compact copies.
for (const [name, set, brain] of [["the shipped rule set and brains", {}, "brain5"], ["a changed rule set and brain", { "game.supportBonus": 2 }, "brain5:unit=9"]]) {
  const rec = played({ rules: "v3.15", format: "blitz5", n: brain, s: "standard", seed: "TEST-0652", first: "N", set }), c = JSON.parse(J(Core.compact(rec))), m = Core.load(c), changed = !!Object.keys(set).length;
  ok(m.ok && m.hash === W.actionsHash(rec.actions) && J(m.result) === J(rec.result), `compact, ${name}: the same hash and result`);
  ok((typeof c.ruleset === "string") === !changed && (typeof c.brains.N === "string") === !changed && c.brains.S === "standard", `compact, ${name}: ${changed ? "kept whole" : "named by id"}`);
  ok(!("started" in c || "uiTrail" in c || "botMoves" in c), `compact, ${name}: no start time, trail or bot reasons`);
}

// 4. Altered, unfinished and broken records.
{
  const base = Core.expand(shortest("std7")), alter = (fn) => { const r = E.clone(base); fn(r); return Core.load(r); }, i = base.actions.findIndex((a, k) => k > 20 && a.type === "move"), k = base.actions.findIndex((a, n) => n > 20 && a.type === "attack");
  let m = alter((r) => { r.actions[i].to = r.actions[i].to === "A3" ? "A4" : "A3"; });
  ok(!m.ok && m.at === i && m.error.includes(`step ${i}`), `an altered move is refused at its step (${m.error})`);
  m = alter((r) => { delete r.actions[k].die; }); ok(!m.ok && m.at === k, "an attack with no saved die is refused at its step");
  m = alter((r) => { r.result = { winner: "N", how: "TKO, not really" }; }); ok(!m.ok && m.at === m.length && /saved/.test(m.error), "another saved result is refused, at the last step");
  m = alter((r) => { r.actions = r.actions.slice(0, k + 1); r.result = null; }); ok(m.ok && m.unfinished, "an unfinished match opens, labelled");
  m = alter((r) => { r.actions = r.actions.slice(0, k + 1); r.result = null; r.actions[k].die = r.actions[k].die === 7 ? 8 : 7; });
  const d = Core.draws(m); ok(!d.ok && d.step === k, "a die that doesn't follow the seed is found, with its step");
  let e = null; try { Core.playOn(m, 0); } catch (x) { e = x; } ok(e && /same dice/.test(e.message), "then the same dice can't be asked for");
  ok(!Core.load({ actions: [] }).ok && !Core.load(null).ok, "something that is no record is refused, not guessed");
}

// 5. The report and folder mode.
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "moments-")), put = (n, x) => fs.writeFileSync(path.join(dir, n), J(x));
  const a = shortest("blitz5"), b = shortest("std7"), ra = analyse(Core.load(a), "a note"), rb = analyse(Core.load(b));
  ok(print(ra).startsWith("Note: a note") && /STORY[\s\S]*MOMENTS[\s\S]*COUNTS/.test(print(ra)), "the report prints the note, story, moments and counts in order");
  for (const [m, r] of [[Core.load(a), ra], [Core.load(b), rb]]) {
    const lost = (t) => m.lite[0].units.filter((u) => u.team === t && m.lite[m.length].units.find((x) => x.uid === u.uid).hp <= 0).length, sum = (o) => Object.values(o).reduce((x, y) => x + y, 0);
    ok(["N", "S"].every((t) => r.counts[t].lost === lost(t) && sum(r.counts[t].removals) === lost(E.foeOf(t))), `${r.format}: the counts' losses and removals match the final state`);
  }
  put("1.json", a); put("2.json", Core.expand(a)); put("3.json", b);
  const stale = E.clone(rb); stale.checks.missed_kill = 0; stale.moments = []; put("4.json", stale);
  const lone = E.clone(stale); lone.match = "00000000:1"; put("5.json", lone);
  const d = folder(dir);
  ok(d.rows.length === 2 && d.notes.some((n) => /^2\.json: the same match/.test(n)), "folder: the same match twice counts once");
  ok(d.notes.some((n) => /^4\.json.*recomputed/.test(n)) && d.notes.some((n) => /^5\.json.*left out/.test(n)), "folder: moments from another check version are never added, and it says so");
  const total = ra.moments.length + rb.moments.length, got = Object.entries(d.totals.all).filter(([k]) => k !== "side_turns").reduce((x, [, n]) => x + n, 0);
  ok(got === total && d.totals.bot.side_turns === d.totals.all.side_turns && !d.totals.human, `folder: the totals are the two matches' ${total} moments`);
  ok(/Totals over 2 matches/.test(printFolder(d)), "folder: prints");
  fs.rmSync(dir, { recursive: true });
}

// 6. The core loads in a page after the board's own files, with no module system.
{
  const page = vm.createContext({ console });
  for (const f of ["board/fields.js", "board/data.js", "board/engine.js", "board/brain.js", "board/bot.js", "board/squad.js", "board/watch.js", "sims/moments/core.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), page);
  page.rec = J(shortest("blitz5"));
  ok(vm.runInContext("var m = GGMoments.load(JSON.parse(rec)); m.ok && GGMoments.open(m, 30).turn", page) === Core.open(shortest("blitz5"), 30).turn, "the core opens a record with no module system or file access");
}

// 7. A brain spec with the setting's group written out is the same brain; a wrong group or setting is refused.
{
  const said = (s) => { try { return J(Core.brainOf(s)); } catch (e) { return e.message; } };
  ok(said("brain17:model.unit=9") === said("brain17:unit=9") && said("brain17:unit=9") !== said("brain17"), "brain17:model.unit=9 reads as brain17:unit=9");
  ok(/has no setting/.test(said("brain17:spend.unit=9")) && /has no setting/.test(said("brain17:model.nope=1")) && /not on this board/.test(said("brain0")), "a spec with a wrong group, setting or brain is refused");
}

// 8. Human records are private: no JSON file in the repository holds a match with a human side.
{
  const bad = []; let n = 0;
  (function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      if (f.name === ".git" || f.name === "node_modules") continue;
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.jsonl?$/.test(f.name)) { n++; const t = fs.readFileSync(p, "utf8"); if (/"type"\s*:\s*"human"/.test(t) && /"actions"/.test(t)) bad.push(path.relative(ROOT, p)); }
    }
  })(ROOT);
  ok(n > 0 && !bad.length, `no match with a human side in ${n} JSON files${bad.length ? `: ${bad.join(", ")}` : ""}`);
  ok(bank.every((x) => ["N", "S"].every((t) => x.record.opts.players[t].type === "bot")), "every bank record is computer against computer");
}

console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);
