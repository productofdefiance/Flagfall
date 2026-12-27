// @test job=rules quick=yes release=yes night=no
// The attack overlay's logic (Brief 039, Approved UI v10), in Node: no page, no drawing on screen.
// - each kind of unit's line, read from its card's role, for all eight cards (Cavalry's from a test card list);
// - the dark pill keeps only the dice ("Dice 7", "Die 4") and the floating number's text ("−6", "−4.5", "−9 · OUT");
// - beats built from the engine's own match-log entry: the hit lands before any reaction (1.12), an HP number never
//   changes before its hit, and after the last beat nothing is overridden (the field is the engine's state, 1.13);
// - a melee kill slides the attacker into the hex; a ranged or Reach kill doesn't move it (3.6);
// - shots are arcs, Reach and Javelin are straight (4.9, 6.17); parry and set spear float on the right unit with their
//   icons (6.3, 3.13); the six specials each draw their own gold shape;
// - reduced motion: the finished picture still for 1 s, tokens at their end state at once;
// - speeds: when the bot's next action may land (Slow after the beats and the pause; Medium 0.75 s and Fast 0.08 s
//   after the last started), actions sharing a unit never overlap, an end of turn waits for everything, Skip waits for
//   nothing;
// - no damage number shown exceeds the HP left (the Editor, 4 Dec): an overkill special, an overkill dice range (kill
//   chance unchanged), a flag holder's pool and the half-point edges, in the panels, the floating number and the log;
// - Cavalry's helpers (section 9) draw with a fixed set-up;
// - the speed is not in a watch link or a game record, and nothing in the engine or lab reads fx.js.
// node tests/test_fx.js
const fs = require("fs"), path = require("path");
const E = require("../engine.js"); const { PRESETS } = require("../data.js"); const UI = require("../ui.js"); const FX = require("../fx.js");
const W = require("../watch.js");
const NEW = PRESETS[PRESETS.length - 1], V1 = require("../data.js").DEFAULT_RULESET;   // match3: one die
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const L = (a) => a.map(([id, card]) => ({ id, card }));
const U = (st, id) => E.unitByUid(st, id);
function setup(rs, lineN, lineS, place) {
  const st = E.newMatch(rs || NEW, { first: "N", lineups: { N: L(lineN), S: L(lineS) } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  const park = { N: ["A6", "B6", "C6", "G6", "H6", "I6", "A7"], S: ["A14", "B14", "C14", "G14", "H14", "I14", "A13"] };
  for (const u of st.units) if (!place[u.uid]) u.hex = park[u.team].shift();
  for (const uid in place) U(st, uid).hex = place[uid];
  st.cmd = 10;
  return st;
}
/** Apply an action and build its play, as the board does (pos: a hex's field point, from the field's own geometry). */
function play(st, action, die) {
  const n0 = st.events.length, r = E.act(st, action, () => die || 7);
  if (!r.ok) throw new Error(r.error);
  const ev = st.events.slice(n0).find((e) => e.action);
  const G = E.fieldOf(st), pos = (h) => { const [q, rr] = G.parse(h), [gx, gy] = G.geo(q, rr); return [30 + 45 * gx, 26 * gy]; };
  const ctx = { pos, fmt: E.fmt, line: (c) => UI.lineKind(st.rs, c), flagHex: (t) => G.FLAG[t], flagPill: (t) => pos(G.FLAG[t]), specialKind: action.type === "special" ? E.specialOf(st, U(st, action.uid)) : null };
  return { r, ev, p: FX.build(ev, ctx), pos };
}
const at = (p, ms) => FX.sample(p, ms);

// ---- One lookup: kind of unit → line ----
{
  const cards = Object.assign({}, NEW.cards, { HC: { icon: "heavyCav" }, LC: { icon: "lightCav" } });
  const rs = { cards }, want = { HM: "cut", LM: "cut", HA: "thrust", LA: "thrust", HR: "arrow", LR: "arrow", HC: "lance", LC: "lance" };
  for (const c in want) ok(UI.lineKind(rs, c) === want[c], `${c} draws a ${want[c]} (${UI.lineKind(rs, c)})`);
  ok(UI.lineKind({ cards: { XC: {} } }, "XC") === "lance" && UI.lineKind({ cards: { ZA: {} } }, "ZA") === "thrust", "a card with no icon falls back on its code's role letter");
}
// ---- The dark pill and the floating number ----
{
  ok(UI.diceToast({ rs: NEW }, 7) === "Dice 7", `two dice: "${UI.diceToast({ rs: NEW }, 7)}"`);
  ok(!V1.switches.dice2d6 && UI.diceToast({ rs: V1 }, 4) === "Die 4", `one die: "${UI.diceToast({ rs: V1 }, 4)}"`);
  ok(!/damage|pulled|→/.test(UI.diceToast({ rs: NEW }, 7)), "the pill never carries the damage");
  ok(FX.floatText(6, false, E.fmt) === "−6" && FX.floatText(4.5, false, E.fmt) === "−4.5" && FX.floatText(16, false, E.fmt) === "−16", "−6, −4.5, −16 (U+2212)");
  ok(FX.floatText(9, true, E.fmt) === "−9 · OUT", `a kill: "${FX.floatText(9, true, E.fmt)}"`);
  const app = (() => { const d = path.join(__dirname, "..", "app"); return fs.readdirSync(d).filter((f) => f.endsWith(".js")).sort().map((f) => fs.readFileSync(path.join(d, f), "utf8")).join("\n"); })();   // the screen code, board/app/ (Brief 045)
  ok(/toast\(UI\.diceToast\(st, r\.die\)\)/.test(app) && !/Die"\} \$\{r\.die\} →/.test(app), "the board's act() toasts only the dice");
}

// ---- Beats from the engine's entry: a melee kill takes the hex ----
{
  const st = setup(null, [["HM", "HM"]], [["LR", "LR"]], { "N-HM": "E9", "S-LR": "E10" });
  U(st, "S-LR").hp = 3;
  const before = U(st, "N-HM").hex, { ev, p } = play(st, { type: "attack", uid: "N-HM", target: "S-LR" });
  ok(ev.targets[0].removed && ev.take === "E10" && U(st, "N-HM").hex === "E10", "the engine: a kill, the attacker takes E10");
  ok(p.strikes[0].shape === "cut", "Heavy Melee strikes with a cut");
  const t0 = at(p, 100), tHit = at(p, FX.T.strike + 1), tEnd = at(p, p.end + 1);
  ok(t0.tokens["S-LR"].hp === 3 && t0.tokens["S-LR"].o === 1, "before the hit: the target still shows its HP");
  ok(tHit.tokens["S-LR"].hp === 0 && tHit.tokens["S-LR"].ghost, "at the hit: the target's HP goes and it starts to fade");
  ok(at(p, FX.T.strike + FX.T.killFade + 1).tokens["S-LR"].o <= 0.25 + 1e-9, "a killed token fades to 25% over 0.3 s");
  const near = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
  ok(near(at(p, FX.T.react - 1).tokens["N-HM"].p, p.tokens["N-HM"].path[0].p), "the attacker stays on its hex until beat 2 (no lunge)");
  const fin = p.tokens["N-HM"].path[p.tokens["N-HM"].path.length - 1];
  ok(fin.t > FX.T.react && near(at(p, fin.t).tokens["N-HM"].p, fin.p), "beat 2: the attacker slides into the hex it took");
  ok(Object.keys(tEnd.tokens).length === 0 && tEnd.svg === "", "after the beats: nothing overridden, nothing drawn (the engine's state)");
  ok(/· OUT/.test(t0.svg + tHit.svg) && tHit.svg.includes("#1f2421"), "the kill's number reads · OUT in an ink pill");
  ok(Math.abs(p.end - FX.T.end) < 1e-9, `the beats end at 1.7 s, the step into the hex included (${p.end})`);
  ok(before === "E9", "set-up sanity");
}
// ---- A ranged kill and a Reach kill don't move the attacker; arcs and straight lines ----
{
  const st = setup(null, [["HR", "HR"]], [["LM", "LM"]], { "N-HR": "E8", "S-LM": "E11" });
  U(st, "S-LM").hp = 2;
  const { p } = play(st, { type: "attack", uid: "N-HR", target: "S-LM" });
  ok(p.strikes[0].shape === "arrow" && U(st, "N-HR").hex === "E8" && p.tokens["N-HR"] === undefined, "a ranged kill: an arrow, and the attacker never moves");
  const a = FX.arcPts([0, 0], [100, 0], 0.28, 0, 1), mid = a.q(0.5);
  ok(Math.abs(Math.abs(mid[1]) - 28) < 1e-9, `the arrow's arc bulges 0.28 × the distance (${mid[1].toFixed(2)})`);
  const b = FX.arcPts([0, 0], [100, 0], 0.28, 0, 1), c = FX.arcPts([0, 0], [100, 0], 0.28, 0, 1);
  ok(b.q(0.5)[1] === c.q(0.5)[1], "always to the same side for a given pair of hexes");
}
{
  const st = setup(null, [["HA", "HA"]], [["LM", "LM"]], { "N-HA": "E8", "S-LM": "E10" });
  U(st, "S-LM").hp = 1;
  const { ev, p } = play(st, { type: "attack", uid: "N-HA", target: "S-LM" });
  ok(ev.reach && ev.targets[0].removed && !ev.take && U(st, "N-HA").hex === "E8", "the engine: a Reach kill from 2 hexes, no step in");
  ok(p.strikes[0].shape === "thrust" && p.tokens["N-HA"] === undefined, "Reach: a thrust (straight), the attacker stays");
  const svg = FX.thrust([0, 0], [120, 0], FX.RED, 1, true);
  ok(!/Q[^Z]*Q/.test(svg.split("<path")[1] || "") && /M15 0L/.test(svg), "the thrust's shaft is one straight stroke");
}
// ---- Brief 012-2: the fort blocks a parry (a holder attacks a braced Heavy Melee from its own flag, v3.11) ----
// The engine notes parry { by, fort: true } with no amount: no parry float (it read "NaN"), the HP numbers stay numbers.
{
  const G = E.fieldOf(setup(null, [["HM", "HM"]], [["HM", "HM"]], {})), flag = G.FLAG.N, foe = G.NBRS[flag].find((h) => !G.onFlag(h));
  const st = setup(null, [["HM", "HM"]], [["HM", "HM"]], { "N-HM": flag, "S-HM": foe });
  U(st, "S-HM").braced = true;
  const { ev, p } = play(st, { type: "attack", uid: "N-HM", target: "S-HM" });
  ok(ev.parry && ev.parry.fort && ev.parry.amount === undefined, `the engine: the fort blocks the parry and notes no amount (${JSON.stringify(ev.parry)})`);
  ok(!p.hits.some((h) => h.icon === "parry" || h.uid === "N-HM"), `no parry float on the holder (${JSON.stringify(p.hits.map((h) => [h.uid, h.text, h.icon]))})`);
  ok(p.hits.every((h) => !/NaN/.test(h.text)), "no floating number reads NaN");
  const end = at(p, FX.duration(p) + 1);
  ok(!/NaN/.test(end.svg) && Object.values(end.tokens).every((t) => t.hp === undefined || isFinite(t.hp)), "no NaN anywhere in the drawn beats or token HP");
  ok(end.tokens["N-HM"] === undefined || end.tokens["N-HM"].hp === ev.unit.hpAfter, "the holder's HP is the engine's");
}
// ---- Brief 012-3: Charge and Breakaway trace their route, then strike (the Editor, 11 Dec) ----
// Built from the engine's own match-log entry on a 9v9 v3.11 position: the rider slides along the route hex by hex with
// a gold line traced behind it, each unit ridden over is hit as the rider reaches its hex, then the strike lands from
// where the ride ended. A ride from where it stands plays as before.
{
  const CAV = [["HC", "HC"], ["LC", "LC"], ["HM", "HM"], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]];
  // Brief 060: pinned to v3.14 (ridden over only); v3.15 weaves past the same Light Ranged instead (checked below).
  const V314 = PRESETS.find((x) => x.id === "v3.14");
  const ride9 = (place, rs) => {
    const st = E.newMatch(rs || V314, { first: "N", size: 9, lineups: { N: L(CAV), S: L(CAV) } }), G = E.fieldOf(st);
    for (const team of ["N", "S"]) { const z = E.deployZone(st, team).filter((h) => !G.onFlag(h)), p = {}; let i = 0; for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++]; E.act(st, { type: "deploy", team, placements: p }); }
    const park = { N: G.CELLS.filter((h) => /^A/.test(h)), S: G.CELLS.filter((h) => new RegExp("^" + G.COLS[G.COLS.length - 1]).test(h)) };
    for (const u of st.units) u.hex = park[u.team].shift();
    for (const uid in place) U(st, uid).hex = place[uid];
    for (const u of st.units) { u.stam = E.baseStamina(st, u); u.done = false; }
    st.cmd = 99; U(st, "N-LC").sp = "charged"; U(st, "N-HC").sp = "charged";
    return st;
  };
  // Breakaway: Light Cavalry D9 rides over Light Ranged D12 to D13 and strikes Light Anti-Cavalry C13.
  const sb = ride9({ "N-LC": "D9", "S-LR": "D12", "S-LA": "C13" });
  const { ev, p, pos } = play(sb, { type: "special", uid: "N-LC", target: "S-LA", taps: ["D12", "D13"] });
  const route = ev.ride.path, rider = p.tokens["N-LC"], hOver = p.hits.find((h) => h.uid === "S-LR"), hMain = p.hits.find((h) => h.uid === "S-LA");
  ok(JSON.stringify(route) === '["D9","D10","D11","D12","D13"]', `the engine's route (${route})`);
  ok(rider && JSON.stringify(rider.path.map((x) => x.p)) === JSON.stringify(route.map(pos)) && rider.path.every((x, i) => i === 0 || x.t > rider.path[i - 1].t), "the rider slides along every hex of the route, in order");
  const tAt = (hex) => rider.path[route.indexOf(hex)].t;
  ok(hOver && hMain && hOver.t === tAt("D12") && hOver.t < hMain.t, `the unit ridden over is hit as the rider reaches D12 (${hOver && hOver.t} ms), before the strike (${hMain && hMain.t} ms)`);
  const lanceS = p.strikes.find((x) => x.shape === "lance"), trace = p.strikes.find((x) => x.shape === "route");
  ok(trace && trace.t === 0 && trace.dur === tAt("D13") && JSON.stringify(trace.points) === JSON.stringify(route.map(pos)), "a gold line traces the whole route while the rider rides it");
  ok(lanceS && lanceS.t === tAt("D13") && JSON.stringify(lanceS.from) === JSON.stringify(pos("D13")) && hMain.t === lanceS.t + FX.T.strike, "the strike starts where the ride ended, once it has ended");
  const mid = at(p, (tAt("D11") + tAt("D12")) / 2);
  ok(mid.tokens["N-LC"].p[1] > pos("D11")[1] - 1e-6 && mid.tokens["N-LC"].p[1] < pos("D12")[1] + 1e-6 && mid.tokens["S-LR"].hp === ev.targets.find((x) => x.uid === "S-LR").hpBefore && mid.tokens["S-LA"].hp === 15, "mid-ride: the rider is between D11 and D12; nobody's HP has changed yet");
  const after = at(p, hOver.t + 1);
  ok(after.tokens["S-LR"].hp === ev.targets.find((x) => x.uid === "S-LR").hpAfter && after.tokens["S-LA"].hp === 15, "after passing D12: the unit ridden over shows its new HP, the target not yet");
  const half = at(p, tAt("D11")), full = at(p, tAt("D13"));
  const pathLen = (svg) => ((/<path d="M([^"]+)" fill="none" stroke="#[0-9a-f]+" stroke-width="3.5"/.exec(svg) || [])[1] || "").split("L").length;
  ok(pathLen(half.svg) < pathLen(full.svg) && pathLen(full.svg) === route.length, `the traced line grows with the rider (${pathLen(half.svg)} → ${pathLen(full.svg)} points)`);
  ok(p.end * 1 >= hMain.t + FX.T.hold - FX.T.burst, "the play lasts long enough for the strike's number to be read");
  const whole = FX.routeTrace(trace.points, FX.GOLD, 1), before = at(p, trace.fadeAt - 1), gone = at(p, trace.fadeAt + FX.T.fade + 1);
  ok(trace.fadeAt === hMain.t && before.svg.includes(whole) && !gone.svg.includes(whole) && gone.svg !== "", "the route stays until the strike lands, then clears (it would cover the HP numbers along it), the rest of the play goes on");
  const endS = at(p, FX.duration(p) + 1);
  ok(Object.keys(endS.tokens).length === 0 && endS.svg === "", "after the beats nothing is overridden: the field is the engine's state");
  // Brief 060 (v3.15): the same taps weave past Light Ranged and hit it from the side as the rider reaches the hex it is hit from.
  {
    const V315 = PRESETS.find((x) => x.id === "v3.15");
    const w = play(ride9({ "N-LC": "D9", "S-LR": "D12", "S-LA": "C13" }, V315), { type: "special", uid: "N-LC", target: "S-LA", taps: ["D12", "D13"] });
    const wr = w.ev.ride, wk = w.p.tokens["N-LC"], wh = w.p.hits.find((h) => h.uid === "S-LR"), wm = w.p.hits.find((h) => h.uid === "S-LA");
    const side = (wr.overHits || []).find((o) => o.uid === "S-LR");
    ok(side && side.side && wr.path.indexOf(side.from) > 0, `v3.15: the engine hits Light Ranged from the side (${JSON.stringify(side)})`);
    const ti = side ? wk.path[wr.path.indexOf(side.from)].t : -1, lance = side && w.p.strikes.find((x) => x.shape === "lance" && JSON.stringify(x.from) === JSON.stringify(w.pos(side.from)) && JSON.stringify(x.to) === JSON.stringify(w.pos("D12")));
    ok(wh && wm && wh.t === ti && wh.t < wm.t, `v3.15: the side hit lands as the rider reaches ${side && side.from} (${wh && wh.t} ms vs ${ti}), before the strike`);
    ok(!!lance && lance.t < wh.t, "v3.15: a lance strikes the unit hit from the side");
  }
  // Charge: Heavy Cavalry F9 rides 3 hexes to F12 and strikes Heavy Ranged F13 head-on.
  const sc = ride9({ "N-HC": "F9", "S-HR": "F13" });
  const o = E.options(sc, "N-HC").special, r3 = o.rides.find((x) => x.hexes === 3 && x.targets.some((t) => t.target === "S-HR"));
  if (!r3) ok(false, "set-up: a 3-hex Charge at Heavy Ranged");
  else {
    const c = play(sc, { type: "special", uid: "N-HC", target: "S-HR", from: r3.from });
    const k = c.p.tokens["N-HC"], hit = c.p.hits.find((h) => h.uid === "S-HR"), ln = c.p.strikes.find((x) => x.shape === "lance");
    ok(JSON.stringify(c.ev.ride.path) === JSON.stringify(r3.path) && k.path.length === 4 + (c.ev.take ? 1 : 0) && JSON.stringify(k.path[3].p) === JSON.stringify(c.pos(r3.from)), `Charge: the rider rides its 3 hexes (${r3.path})`);
    ok(ln && JSON.stringify(ln.from) === JSON.stringify(c.pos(r3.from)) && ln.t === k.path[3].t && hit.t === ln.t + FX.T.strike, "Charge: the lance strikes from the end of the ride, after it");
    if (c.ev.take) ok(JSON.stringify(k.path[4].p) === JSON.stringify(c.pos(c.ev.take)) && k.path[4].t > hit.t, "Charge: a rider that knocks its target out takes the hex after the hit");
  }
  // From where it stands: no ride, the strike lands as before (at the strike beat).
  const s0 = ride9({ "N-HC": "F9", "S-HR": "F10" });
  const c0 = play(s0, { type: "special", uid: "N-HC", target: "S-HR", from: "F9" });
  ok(!c0.p.strikes.some((x) => x.shape === "route") && c0.p.hits.find((h) => h.uid === "S-HR").t === FX.T.strike && (!c0.p.tokens["N-HC"] || c0.p.tokens["N-HC"].path.length === 1), "a Charge from where it stands plays as before: no route, the hit at the strike beat");
}
// ---- Brief 069 (v3.18): Quick Draw replays as the archer's own shot, in Parry's place; Pursuit without damage floats nothing ----
{
  const V318 = PRESETS.find((p) => p.id === "v3.18");
  const st = setup(V318, [["LR", "LR"]], [["LR", "LR"], ["HM", "HM"]], { "N-LR": "E8", "S-LR": "E11" });
  U(st, "S-LR").braced = true;
  const { ev, p, pos } = play(st, { type: "attack", uid: "N-LR", target: "S-LR" });
  const hit = p.hits.find((h) => h.uid === "S-LR"), qd = p.hits.find((h) => h.uid === "N-LR"), shot = p.strikes.find((x) => JSON.stringify(x.from) === JSON.stringify(pos("E11")));
  ok(ev.quickDraw && ev.quickDraw.by === "S-LR" && ev.quickDraw.amount === 2, "the engine: the braced Light Ranged draws for 2");
  ok(shot && shot.shape === "arrow" && JSON.stringify(shot.to) === JSON.stringify(pos("E8")) && shot.t >= hit.t, "its arrow flies back at the attacker, after the hit");
  ok(qd && qd.icon === "parry" && /2/.test(qd.text) && qd.t === shot.t + FX.T.strike, `then the number, with Parry's icon (${qd && qd.text})`);
  ok(at(p, qd.t - 1).tokens["N-LR"].hp === ev.unit.hpBefore && at(p, qd.t + 1).tokens["N-LR"].hp === ev.unit.hpAfter, "the attacker's HP changes with it, never before");
  const s2 = setup(V318, [["LM", "LM"]], [["LC", "LC"], ["HM", "HM"]], { "N-LM": "E9", "S-LC": "E10" }); U(s2, "S-LC").braced = true;
  const m = play(s2, { type: "move", uid: "N-LM", to: "E8" });
  ok((m.ev.pursuit || []).length === 1 && m.p.hits.length === 0, "Pursuit without damage floats no number");
}
// ---- Parry (6.3) and set spear (3.13): on the right unit, with their icons, after the hit ----
{
  const st = setup(null, [["LM", "LM"]], [["HM", "HM"]], { "N-LM": "E9", "S-HM": "E10" });
  U(st, "S-HM").braced = true;
  const { ev, p } = play(st, { type: "attack", uid: "N-LM", target: "S-HM" });
  ok(ev.parry && ev.parry.by === "S-HM", "the engine: the braced Heavy Melee parries");
  const hit = p.hits.find((h) => h.uid === "S-HM"), par = p.hits.find((h) => h.uid === "N-LM");
  ok(hit && par && par.icon === "parry" && par.t > hit.t, `the parry floats on the attacker with its icon, after the hit (${hit && hit.t} < ${par && par.t})`);
  ok(at(p, par.t - 1).tokens["N-LM"].hp === ev.unit.hpBefore && at(p, par.t + 1).tokens["N-LM"].hp === ev.unit.hpAfter, "the attacker's HP changes with the parry, never before");
  ok(!at(p, hit.t - 1).svg.includes("fxnum"), "no number shows before the hit");
  const mid = at(p, par.t + 1);
  ok(mid.svg.indexOf(">−") > -1 && (mid.svg.match(/class="fxnum"/g) || []).length === 2, "after the parry both numbers are up");
}
{
  const st = setup(null, [["HM", "HM"]], [["LR", "LR"], ["HA", "HA"]], { "N-HM": "E9", "S-LR": "E10", "S-HA": "F10" });
  U(st, "S-LR").hp = 1; U(st, "S-HA").braced = true;
  const ok1 = E.fieldOf(st).dist("E10", "F10") === 1;
  const { ev, p } = play(st, { type: "attack", uid: "N-HM", target: "S-LR" });
  if (ok1 && ev.spear && ev.spear.length) {
    const sp = p.hits.find((h) => h.icon === "setspear"), hit = p.hits.find((h) => h.uid === "S-LR");
    ok(sp && sp.uid === "N-HM" && sp.t > hit.t, "the set spear floats on the unit that took the hex, with its icon, after the hit");
    const slide = p.tokens["N-HM"].path[1];
    ok(slide && sp.t >= slide.t, "the spear lands once the attacker has stepped in");
  } else ok(false, `set-up: the kill should set off the spear (${JSON.stringify(ev.spear)})`);
}
// ---- The six specials, in gold ----
{
  const fire = (code, foes, place, setHp) => {
    const st = setup(null, [[code, code]], foes, place);
    U(st, "N-" + code).sp = "charged"; U(st, "N-" + code).stam = 5;
    if (setHp) setHp(st);
    const t = foes[0][0];
    return play(st, { type: "special", uid: "N-" + code, target: "S-" + t });
  };
  const arc = fire("HM", [["LM", "LM"], ["LR", "LR"]], { "N-HM": "E9", "S-LM": "E10", "S-LR": "F10" });
  ok(arc.p.strikes[0].shape === "arc" && arc.p.strikes[0].gold && arc.p.strikes[0].targets.length === arc.ev.targets.length, `Arc Hit: one gold blade through every target (${arc.ev.targets.length})`);
  ok(arc.p.hits.filter((h) => h.t === FX.T.strike).length === arc.ev.targets.length, "Arc Hit: every target's number floats at the hit");
  const blade = FX.arcBlade([0, 0], [[60, 0], [0, 60]], FX.GOLD, 1, true), guide = FX.arcBlade([0, 0], [[60, 0], [0, 60]], FX.GOLD, 0.5, false);
  ok(/fill="#d9a514"/.test(blade) && !/fill="#d9a514"/.test(guide), "Arc Hit: a guide arc draws first, then the blade appears");
  const po = fire("LM", [["LR", "LR"]], { "N-LM": "E9", "S-LR": "E10" }, (st) => (U(st, "S-LR").hp = 1));
  ok(po.p.strikes[0].shape === "cut" && po.p.strikes[0].gold && po.ev.take === "E10" && po.p.tokens["N-LM"].path.length === 2, "Pick Off: a gold cut; on a kill it steps in in beat 2");
  const be = fire("HR", [["LM", "LM"]], { "N-HR": "E8", "S-LM": "E11" });
  ok(be.p.strikes[0].shape === "arrow" && be.p.strikes[0].gold, "Bullseye: one gold arrow");
  const as = fire("LR", [["LM", "LM"]], { "N-LR": "E8", "S-LM": "E10" });
  ok(as.p.strikes[0].shape === "storm" && as.p.strikes[0].gold && as.p.hits.length === 1, "Arrow Storm: three gold arrows, one number");
  const storm = FX.storm([0, 0], [100, 0], FX.GOLD, 1, true);
  ok((storm.match(/L/g) || []).length > 0 && (storm.match(/fill="#d9a514"/g) || []).length === 3, "Arrow Storm: three heads at the same tip");
  const sk = fire("HA", [["LM", "LM"], ["LR", "LR"]], { "N-HA": "E8", "S-LM": "E9", "S-LR": "E10" });
  ok(sk.p.strikes[0].shape === "thrust" && sk.p.strikes[0].gold && sk.ev.targets.length === 2 && sk.p.hits.length === 2, `Skewer: one gold thrust through the first into the second, both numbers (${sk.ev.targets.length} hits)`);
  const jv = fire("LA", [["HR", "HR"]], { "N-LA": "E8", "S-HR": "E11" });
  ok(jv.p.strikes[0].shape === "javelin" && jv.p.strikes[0].gold, "Javelin: its own straight gold spear");
  ok(!/Q/.test(FX.javelin([0, 0], [150, 0], FX.GOLD, 1, false)), "Javelin never curves");
  ok(FX.floatPill([0, 0], "−7", { gold: true, icon: "special" }).includes('stroke="#d9a514" stroke-width="2.2"'), "a special's number has the 2.2 gold edge and the bolt");
}
// ---- A pull: the line to the flag hex, the number over the flag pill, the flag's HP changes at the hit ----
{
  const st = setup(null, [["HM", "HM"]], [["LR", "LR"]], {});
  const G = E.fieldOf(st), nb = G.NBRS[G.FLAG.S].find((h) => !st.units.some((u) => u.hex === h));
  U(st, "N-HM").hex = nb;
  const { ev, p } = play(st, { type: "pull", uid: "N-HM" });
  ok(p.strikes.length === 1 && p.hits[0].flag && p.flags.S && p.flags.S[0].v === ev.flag.S[0], "a pull: one line, its number over the flag pill");
  ok(at(p, FX.T.strike - 1).flags.S === ev.flag.S[0] && at(p, FX.T.strike + 1).flags.S === ev.flag.S[1], "the flag's HP changes at the hit, never before");
}
// ---- A move: hex to hex at 0.12 s a hex, nothing drawn ----
{
  const st = setup(null, [["LM", "LM"]], [["HM", "HM"]], { "N-LM": "E7", "S-HM": "A14" });
  const { ev, p } = play(st, { type: "move", uid: "N-LM", to: "E9" });
  const k = p.tokens["N-LM"];
  ok(k.path.length === ev.path.length + 1 && Math.abs(k.path[k.path.length - 1].t - FX.T.hex * ev.path.length) < 1e-9, `a move slides along its ${ev.path.length} hexes at 0.12 s each`);
  ok(at(p, 1).svg === "" && Object.keys(at(p, p.end + 1).tokens).length === 0, "a move draws no line and ends on the engine's hex");
}
// ---- Reduced motion ----
{
  const st = setup(null, [["HM", "HM"]], [["LM", "LM"]], { "N-HM": "E9", "S-LM": "E10" });
  const { ev, p } = play(st, { type: "attack", uid: "N-HM", target: "S-LM" });
  p.reduced = true;
  const s0 = at(p, 0);
  ok(s0.tokens["S-LM"].hp === ev.targets[0].hpAfter && s0.svg.includes("fxnum") && !s0.svg.includes("stroke-width=\"5.6\""), "reduced motion: the finished line and number at once, no burst, the HP already changed");
  ok(at(p, 999).svg === s0.svg && at(p, 1000).svg === "" && FX.duration(p) === 1000, "reduced motion: still for 1 s, then gone");
}
// ---- Speeds (§11.1) ----
{
  const prev = { t0: 1000, dur: 1105, uids: new Set(["a", "b"]) };
  ok(FX.nextStart("slow", { t0: 1000, dur: 1700, uids: new Set() }, { pause: 700 }) === 1000 + 1700 + 700, "Slow: after this one's beats, then the bot's pause");
  ok(FX.nextStart("medium", prev, { pause: 700, uids: new Set(["c"]) }) === 1750, "Medium: 0.75 s after the last started (the pause runs alongside)");
  ok(FX.nextStart("fast", prev, { pause: 700, uids: new Set(["c"]) }) === 1080, "Fast: 0.08 s after the last started (the pause isn't waited for)");
  ok(FX.nextStart("medium", prev, { pause: 700, uids: new Set(["b"]), plays: [prev] }) === 2105, "two actions sharing a unit never overlap: the second waits for the first's beats");
  ok(FX.nextStart("fast", prev, { uids: new Set(), all: true, plays: [prev] }) === 2105, "an end of turn waits for everything playing");
  ok(FX.nextStart("fast", prev, { skip: true, plays: [prev], all: true }) === 0, "Skip: no waiting");
  ok(FX.nextStart("fast", prev, { reduced: true, plays: [prev], uids: new Set(["c"]) }) === 2105, "reduced motion: one at a time");
  ok(Math.abs(FX.SPEEDS.slow.factor * FX.T.end - 1700) < 1e-9 && Math.abs(FX.SPEEDS.medium.factor * FX.T.end - 1105) < 1e-9 && Math.abs(FX.SPEEDS.fast.factor * FX.T.end - 680) < 1e-9, "an attack takes 1.7 s, 1.1 s, 0.7 s");
  ok(FX.DEFAULT_SPEED === "medium" && FX.speedOf("nonsense") === "medium", "Medium is the default");
  const st = setup(null, [["HM", "HM"]], [["LM", "LM"]], { "N-HM": "E9", "S-LM": "E10" });
  const { p } = play(st, { type: "attack", uid: "N-HM", target: "S-LM" });
  p.factor = 0.4;
  ok(Math.abs(FX.duration(p) - 680) < 1e-9 && at(p, 0.4 * FX.T.strike + 1).svg.includes("fxnum") && !at(p, 0.4 * FX.T.strike - 1).svg.includes("fxnum"), "Fast multiplies every beat by 0.4");
}
// ---- Cavalry's helpers (section 9), with a fixed set-up ----
{
  const route = [[100, 100], [145, 126], [190, 152], [235, 178]], target = [280, 204];
  const ch = FX.chargeAim(route, target, true);
  ok((ch.match(/<circle/g) || []).length === 3 && />3</.test(ch) && /HEAD-ON/.test(ch) && /stroke-dasharray="7 5"/.test(ch), "Charge aiming: dashed gold ride, discs 1 to 3, HEAD-ON, the lance");
  ok(!/HEAD-ON/.test(FX.chargeAim(route, target, false)), "no HEAD-ON tag when the strike isn't head-on");
  const ba = FX.breakawayAim(route, [[145, 126], [190, 152]], target, 30);
  ok(/>1</.test(ba) && />2</.test(ba) && /stroke-dasharray="5 3"/.test(ba), "Breakaway aiming: count discs on each enemy ridden over, the dashed end hex");
  const tr = FX.trampleAim([100, 100], [145, 126], "cut", 30);
  ok(tr.includes(FX.ICONS.swap) && /stroke-dasharray="5 3"/.test(tr), "Trample aiming: the dashed swap hex and the red swap badge");
  ok(FX.pursuitBadge([100, 100], 30).includes(FX.ICONS.pursuit), "Pursuit: the red pursuit badge");
  const rider = { uid: "r", team: "N", card: "HC", hpBefore: 20, hpAfter: 20 }, foe = { uid: "f", team: "S", card: "HM", hpBefore: 20, hpAfter: 11 };
  const rp = FX.ride({ rider, route, target: { unit: foe, at: target, dmg: 9 }, fmt: E.fmt });
  ok(at(rp, 100).svg.includes('stroke-width="2.4" stroke-linecap="round"/></g>') && at(rp, 100).tokens.r.p[0] > route[0][0], "Charge played: speed marks, the rider slides along the line");
  ok(!at(rp, FX.T.ride - 1).svg.includes("fxnum") && at(rp, FX.T.ride + FX.T.strike + 1).tokens.f.hp === 11, "Charge played: the lance strikes after the ride, then the number floats");
  const over = { uid: "o", team: "S", card: "LM", hpBefore: 16, hpAfter: 12 };
  const bp = FX.ride({ rider, route, over: [{ unit: over, at: route[1], dmg: 4, i: 1 }], target: { unit: foe, at: target, dmg: 9 }, fmt: E.fmt });
  ok(bp.hits[0].uid === "o" && bp.hits[0].t < bp.hits[1].t, "Breakaway played: each enemy ridden over floats as the rider passes it, then the final target");
  const tp = FX.trample({ attacker: { uid: "a", team: "S", card: "HC", hpBefore: 20, hpAfter: 17.5 }, A: [100, 100], defender: { uid: "d", team: "N", card: "HM", hpBefore: 20, hpAfter: 14 }, B: [145, 126], line: "lance", dmg: 6, trample: 2.5, fmt: E.fmt });
  const sw = tp.hits.find((h) => h.icon === "swap");
  ok(sw && sw.below && sw.uid === "a" && sw.text === "−2.5" && at(tp, FX.T.react + FX.T.swap).tokens.a.p[0] === 145, "Trample played: both tokens swap, −2.5 floats below the attacker with the swap icon");
  const pp = FX.pursuit({ mover: { uid: "m", team: "N", card: "LM", hpBefore: 16, hpAfter: 14.5 }, path: route, breakAt: 1, pursuer: { uid: "lc", at: [60, 60] }, dmg: 1.5, fmt: E.fmt });
  ok(pp.hits[0].icon === "pursuit" && pp.hits[0].text === "−1.5" && !/Pursued/.test(at(pp, FX.T.hex + 1).svg), "Pursuit played: −1.5 with the pursuit icon, no word");
}
// ---- The Editor, 4 Dec: no damage number shown exceeds the HP left (display only) ----
{
  // An overkill special: Pick Off for more than the 4.5 HP the target has left. The panel and the floating number
  // say "−4.5"; the engine's own number and its kill stay as they were.
  const st = setup(null, [["LM", "LM"]], [["LR", "LR"]], { "N-LM": "E9", "S-LR": "E10" });
  U(st, "N-LM").sp = "charged"; U(st, "N-LM").stam = 5; U(st, "S-LR").hp = 4.5;
  const sp = E.options(st, "N-LM").special.targets[0], h0 = sp.hits[0];
  const sh = UI.specialSheet(st, U(st, "N-LM"), U(st, "S-LR"), sp), pv = UI.specialPreview(st, U(st, "N-LM"), U(st, "S-LR"), sp);
  ok(h0.dmg > 4.5 && h0.kills, `the set-up overkills (engine ${h0.dmg} on 4.5 HP)`);
  ok(sh.rows[0].shown === 4.5 && sh.rows[0].dmg === h0.dmg && sh.rows[0].kills, `special sheet: −${sh.rows[0].shown}, not −${h0.dmg}; still a kill`);
  ok(pv.segments.length === 1 && pv.segments[0].shown === 4.5 && pv.segments[0].kills, `special panel's outcome: −${pv.segments[0].shown}`);
  const fx = play(st, { type: "special", uid: "N-LM", target: "S-LR" });
  ok(fx.p.hits[0].text === "−4.5 · OUT", `floating number "${fx.p.hits[0].text}"`);
  ok(fx.ev.targets[0].dmg === h0.dmg, "the match-log entry keeps the engine's own number (display only)");
}
{
  // An overkill dice range: the top end of the bar never shows more than the HP left; the kill chance is unchanged.
  const st = setup(null, [["HM", "HM"]], [["HM", "HM"]], { "N-HM": "E9", "S-HM": "E10" });
  U(st, "S-HM").hp = 4.5;
  const a = E.options(st, "N-HM").attacks.find((x) => x.target === "S-HM"), pv = UI.attackPreview(st, U(st, "N-HM"), U(st, "S-HM"), a);
  const raw = UI.outcomeSegments(a.cases, a.effHp), top = Math.max(...a.cases.map((c) => c[0]));
  const killP = (sg) => sg.filter((x) => x.kills).reduce((s2, x) => s2 + x.p, 0);
  ok(top > 4.5 && a.killChance > 0 && a.killChance < 1, `the set-up overkills at the top (${top}) with a kill chance of ${a.killChance}`);
  ok(Math.max(...pv.segments.map((x) => x.shown)) === 4.5, `the top end shows −${Math.max(...pv.segments.map((x) => x.shown))}`);
  ok(pv.segments.every((x) => x.shown <= 4.5 + 1e-9) && pv.segments.filter((x) => x.kills).every((x) => x.shown === 4.5), "every killing segment reads −4.5");
  ok(Math.abs(killP(pv.segments) - killP(raw)) < 1e-9 && Math.abs(killP(pv.segments) - a.killChance) < 1e-9, `kill chance unchanged (${killP(pv.segments)} = ${a.killChance})`);
  ok(pv.segments.reduce((s2, x) => s2 + x.slots, 0) === a.cases.length && Math.abs(pv.segments.reduce((s2, x) => s2 + x.p, 0) - 1) < 1e-9, "one slot per case, chances still add to 100%");
  ok(pv.segments.filter((x) => !x.kills).every((x) => x.shown === x.dmg), "segments that don't kill keep their number");
  // The dice play it out: a high roll that kills floats −4.5 · OUT
  const fx = play(st, { type: "attack", uid: "N-HM", target: "S-HM" }, 12);
  ok(fx.ev.targets[0].removed && fx.ev.targets[0].dmg > 4.5 && fx.p.hits[0].text === "−4.5 · OUT", `a 12 floats "${fx.p.hits[0].text}" (engine ${fx.ev.targets[0].dmg})`);
}
{
  // A flag holder: capped at the HP it shares with its flag (the pool), not at its own share.
  const st = setup(null, [["HM", "HM"]], [["HM", "HM"]], { "N-HM": "E16", "S-HM": "E17" });
  st.pole.S = st.rs.game.poleHP - 4;   // the flag has 4 left
  U(st, "S-HM").hp = 3;
  const t = U(st, "S-HM"), sp = E.poolSplit(st, "S");
  ok(E.isHolder(st, t) && sp.pool === 7, `the holder shares a pool of ${sp && sp.pool} (unit ${sp && sp.unit}, flag ${sp && sp.flag})`);
  ok(UI.hpLeft(st, t) === 7 && UI.hpLeft(st, t) > E.hpShown(st, t), `HP left is the pool (${UI.hpLeft(st, t)}), not its share (${E.hpShown(st, t)})`);
  const a = E.options(st, "N-HM").attacks.find((x) => x.target === "S-HM"), pv = UI.attackPreview(st, U(st, "N-HM"), t, a);
  ok(a.pooled && Math.max(...a.cases.map((c) => c[0])) > 7 && Math.max(...pv.segments.map((x) => x.shown)) === 7, `the bar tops out at −${Math.max(...pv.segments.map((x) => x.shown))} (engine up to ${Math.max(...a.cases.map((c) => c[0]))})`);
  ok(pv.segments.some((x) => !x.kills && x.shown > E.hpShown(st, t)), "a hit above the holder's own share but under the pool still shows in full");
  const fx = play(st, { type: "attack", uid: "N-HM", target: "S-HM" }, 12);
  ok(fx.ev.targets[0].holder && FX.leftOf(fx.ev, fx.ev.targets[0]) === 7 && fx.p.hits[0].text === "−7 · OUT", `floating number "${fx.p.hits[0].text}" (pool ${FX.leftOf(fx.ev, fx.ev.targets[0])}, engine ${fx.ev.targets[0].dmg})`);
}
{
  // The half-point edges: exactly the HP left is shown as it is; a kill on a quarter pool shows the pool as rounded.
  ok(UI.capShown(4.5, 4.5) === 4.5 && UI.capShown(4, 4.5) === 4 && UI.capShown(5, 4.5) === 4.5 && UI.capShown(10.5, 4.5) === 4.5, "4 → −4, 4.5 → −4.5, 5 and 10.5 → −4.5 on 4.5 HP");
  ok(UI.capShown(3, 0) === 0 && FX.capTo(0.5, 0.5) === 0.5, "nothing left shows −0; a half point stays a half point");
  const edge = UI.outcomeSegments([[4, 0.5], [4.5, 0.25], [5, 0.25]], 4.5, 4.5);
  ok(edge.length === 2 && edge[0].shown === 4 && !edge[0].kills && edge[1].shown === 4.5 && edge[1].kills && edge[1].slots === 2 && edge[1].p === 0.5, "4.5 and 5 on 4.5 HP: one killing segment −4.5 (50%); −4 doesn't kill");
  const q = UI.outcomeSegments([[4, 0.5], [4.5, 0.5]], 4.25, E.half(4.25));
  ok(E.half(4.25) === 4.5 && q[0].shown === 4 && !q[0].kills && q[1].shown === 4.5 && q[1].kills, "a 4.25 pool shows as 4.5: −4 doesn't kill, −4.5 does and reads −4.5");
  const st = setup(null, [["HM", "HM"]], [["LR", "LR"]], { "N-HM": "E16", "S-LR": "E17" });
  st.pole.S = st.rs.game.poleHP - 2.75; U(st, "S-LR").hp = 1.5;   // pool 4.25 exactly
  ok(UI.hpLeft(st, U(st, "S-LR")) === E.poolSplit(st, "S").pool && E.poolSplit(st, "S").pool === 4.5, `a 4.25 pool: HP left ${UI.hpLeft(st, U(st, "S-LR"))}, as the board shows it`);
  ok(UI.outcomeSegments([[2, 0.5], [3, 0.5]], 5).every((x) => x.shown === x.dmg), "with no cap given, nothing changes (the old bar)");
}
// ---- The speed is in no watch link and no game record; nothing outside the screen loads fx.js ----
{
  const app = (() => { const d = path.join(__dirname, "..", "app"); return fs.readdirSync(d).filter((f) => f.endsWith(".js")).sort().map((f) => fs.readFileSync(path.join(d, f), "utf8")).join("\n"); })();   // the screen code, board/app/ (Brief 045)
  const uses = app.match(/animSpeed/g) || [];
  ok(/Store\.local\("animSpeed", /.test(app) && !/opts\.animSpeed|match\.animSpeed|speed: animSpeed\(\)\s*[,}]\s*\)\s*;?\s*\/\/ record/.test(app), "the speed is kept only with this phone's preferences (Store.local)");
  ok(uses.length > 0 && !/animSpeed/.test(fs.readFileSync(path.join(__dirname, "..", "watch.js"), "utf8")), "watch.js (watch links, the lab's game record) never reads the speed");
  const spec = W.normalise ? W.normalise({ seed: "AAAA-BBBB-CCCC", rules: NEW.id, format: "std7" }) : { seed: "AAAA-BBBB-CCCC", rules: NEW.id, format: "std7" };
  ok(!/speed|anim/i.test(W.toQuery(spec)), `a watch link carries no speed (${W.toQuery(spec)})`);
  for (const f of ["engine.js", "bot.js", "brain.js", "data.js", "fields.js", "watch.js", "botworker.js"]) ok(!/fx\.js|GGFx/.test(fs.readFileSync(path.join(__dirname, "..", f), "utf8")), `${f} never loads the overlay`);
  for (const f of ["play.js", "order.js", "plan.js"]) ok(!/fx\.js|GGFx/.test(fs.readFileSync(path.join(__dirname, "..", "..", "sims", "lab", f), "utf8")), `the lab's ${f} never loads it`);
}

console.log(`${n - fails}/${n} overlay checks passed`);
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log("ALL OK");
