// Brief 059: find real-game positions for test_brain16.js's P1 to P6. Plays Brain 16 mirror games on the newest rule
// set (default lineups, and all-Light against the default for P5) from rng.js seeds, and prints, for each kind of
// position, the first few found: seed, format, lineups, and the action index to rebuild it at (W.playOut stopped
// before that action). Brain 16 is frozen once it ships, so a position found here rebuilds the same way later.
// node sims/find_evade_positions.js [games per line, default 6]
"use strict";
const path = require("path"), B = path.join(__dirname, "..", "board");
const E = require(path.join(B, "engine.js")), Bot = require(path.join(B, "bot.js")), W = require(path.join(B, "watch.js")), rng = require(path.join(B, "tests", "rng.js"));
const { PRESETS } = require(path.join(B, "data.js"));
const RS = PRESETS[PRESETS.length - 1];
const games = +(process.argv[2] || 6);
const light = (st, u) => /^light/.test(E.card(st, u).icon || ""), heavy = (st, u) => /^heavy/.test(E.card(st, u).icon || "");
const lit = (st, hex, team, not) => E.alive(st).filter((e) => e.team !== team && e.uid !== not && Bot.canThreaten(st, e, hex)).length;
const waiting = (st, team) => E.alive(st).filter((u) => u.team === team && !u.done && u.evadeFrom && E.options(st, u.uid).evading);
const found = { P1: [], P2: [], P3: [], P4: [], P5: [], P6: [] };
const LINES = [
  { format: "std7", tag: "def7" }, { format: "s9", tag: "def9" },
  { format: "std7", tag: "light7", lineN: ["LM", "LM", "LM", "LA", "LA", "LR", "LR"] },
  { format: "blitz5", tag: "light5", lineN: ["LM", "LM", "LA", "LA", "LR"] }
];
function classify(st, a, k, spec) {
  const team = st.toMove, g = st.rs.game;
  if (a.type !== "attack") return;
  const u = E.unitByUid(st, a.uid), t = E.unitByUid(st, a.target);
  if (!u || !t) return;
  const w = waiting(st, team).filter((x) => x.evadeFrom === t.uid && x.uid !== u.uid);
  if (!w.length) return;
  const own = E.alive(st).filter((x) => x.team === team && !x.done && !x.evadeFrom);
  const can = own.map((x) => ({ x, at: E.options(st, x.uid).attacks.find((o) => o.target === t.uid) })).filter((o) => o.at);
  const kill = can.filter((o) => o.at.killChance >= 0.5);
  // a Heavy that can finish: it can hit the target from where it stands, or after a move (Command and Stamina left)
  const reach = (x) => E.options(st, x.uid).attacks.some((o) => o.target === t.uid) || Object.keys(E.reachMap(st, x)).some((hx) => E.canAttackFrom(st, x, hx, t) && E.canAttackAfter(st, x.uid, hx));
  const heavyCan = own.some((x) => heavy(st, x) && reach(x));
  const exposed = w.some((x) => lit(st, x.hex, team, t.uid) >= 2);
  const rec = { seed: spec.seed, format: spec.format, tag: spec.tag, at: k, turn: st.turn, side: team, target: t.uid, waiting: w.map((x) => x.uid).join(" "), cmd: st.cmd };
  if (kill.length && !E.isHolder(st, t)) {   // a holder's KO ends the game, so who finishes doesn't matter
    if (!exposed) found.P2.push(rec);
    else if (heavyCan) found.P3.push(rec); else found.P4.push(rec);
    const lights = E.alive(st).filter((x) => x.team === team && light(st, x) && (x.evadeFrom === t.uid || can.some((o) => o.x === x)));
    const r = lights.map((x) => x.hp / E.card(st, x).hp);
    if (spec.tag.startsWith("light") && lights.length >= 2 && Math.max(...r) >= 0.8 && Math.min(...r) <= 0.45) found.P5.push(rec);
  }
  if (can.length && w.some((x) => st.cmd + 1e-9 >= g.attackCost && st.cmd < g.attackCost + E.card(st, x).hexCost - 1e-9)) found.P6.push(rec);
}
for (const L of LINES) for (let gi = 0; gi < games; gi++) {
  const seed = W.seedFrom(rng("find059-" + L.tag, gi));
  const spec = Object.assign({ seed, rules: RS.id, format: L.format, n: "brain16", s: "brain16", first: "coin", mixN: "default", mixS: "default" }, L.lineN ? { squad: "open", lineN: L.lineN, mixN: undefined } : {});
  let k = 0, p1 = null;
  W.playOut(spec, {
    before(st, c) {
      if (st.phase === "play") classify(st, c.action, k, Object.assign({ tag: L.tag }, spec));
      k++;
    },
    after(st, c, r) {
      const a = c.action;
      if (r && r.ok && a.type === "attack") {
        const u = E.unitByUid(st, a.uid), t = E.unitByUid(st, a.target);
        if (u && t && t.hp > 0 && u.evadeFrom && light(st, u) && Object.keys(E.options(st, u.uid).moves).length) p1 = { key: st.turn + st.toMove, rec: { seed, format: L.format, tag: L.tag, at: k, turn: st.turn, side: u.team, uid: u.uid, target: t.uid }, later: 0, stepped: false };
        else if (p1 && a.target === p1.rec.target && a.uid !== p1.rec.uid && !p1.stepped) p1.later++;
      }
      if (p1 && r && r.ok && a.type === "move" && a.uid === p1.rec.uid && !p1.stepped) p1.stepped = p1.later > 0;
      if (p1 && a.type === "end") { const t = E.unitByUid(st, p1.rec.target); if (p1.stepped && t && t.hp > 0) found.P1.push(p1.rec); p1 = null; }
    }
  });
  // P1 candidates: checked by test_brain16 itself (it plays the rest of the turn); list every Light attack with a pending Evade
  console.error(`played ${L.tag} ${gi}`);
}
for (const kind of ["P1", "P2", "P3", "P4", "P5", "P6"]) { console.log(kind, found[kind].length); for (const r of found[kind].slice(0, 8)) console.log("  " + JSON.stringify(r)); }
