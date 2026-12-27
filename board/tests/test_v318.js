// @test job=rules quick=yes release=yes night=yes
// Rule set v3.18 checks (Brief 069, Game Laws 3.14, 3.8, 5.2, 6.4, 6.11, 6.12, locked by the Editor 27 Dec): Hunker Down
// (Heavy Ranged), Quick Draw (Light Ranged), Trample from the HP left, Pursuit without damage. Every position runs on v3.18
// and on v3.17, which keeps its old result. Plus the words, the sheets (what they say is what the engine deals, over every
// dice result), the bot's Quick Draw setting and the lab's braces_by_unit.
// node tests/test_v318.js
const E = require("../engine.js"), Bot = require("../bot.js"), UI = require("../ui.js"), AB = require("../abilities.js"), W = require("../watch.js");
const { PRESETS } = require("../data.js"), { DEFAULT_BRAINS, BRAIN_LABELS } = require("../brain.js");
const byId = (id) => PRESETS.find((p) => p.id === id), clone = (x) => JSON.parse(JSON.stringify(x));
const V318 = byId("v3.18"), V317 = byId("v3.17"), BOTH = [V317, V318], upTo = PRESETS.slice(0, PRESETS.indexOf(V318));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const U = (st, id) => E.unitByUid(st, id);

// ---------------------------------------------------------------- 1. The preset, setting by setting
ok(V318 && PRESETS.indexOf(V318) === PRESETS.indexOf(V317) + 1 && /^v3\.18 \(\d{4}-\d\d-\d\d\)$/.test(V318.name), "v3.18 follows v3.17, with its date in its name");
{ const diffs = [];
  const walk = (x, y, path) => {
    if (JSON.stringify(x) === JSON.stringify(y)) return;
    if (!x || !y || typeof x !== "object" || typeof y !== "object" || Array.isArray(x)) { diffs.push(path); return; }
    for (const k of new Set(Object.keys(x).concat(Object.keys(y)))) walk(x[k], y[k], path ? path + "." + k : k);
  };
  walk(V318, V317, "");
  ok(diffs.sort().join() === "cards.HR.brace,cards.LR.brace,game.hunkerReduction,game.pursuitDamagePct,game.quickDrawPct,game.trampleHpPct,id,name,note,switches.trampleAnyAdjacent", `v3.18 differs from v3.17 only by the four braces (${diffs.join(", ")})`); }
ok(V318.cards.HR.brace === "hunker" && V318.cards.LR.brace === "quickDraw", "Heavy Ranged hunkers down, Light Ranged draws");
{ const g = V318.game; ok(g.hunkerReduction === 4 && g.quickDrawPct === 25 && g.trampleHpPct === 15 && g.pursuitDamagePct === 0, `the four numbers (${[g.hunkerReduction, g.quickDrawPct, g.trampleHpPct, g.pursuitDamagePct]})`); }
for (const [k, v] of [["quickDrawPct", 0], ["hunkerReduction", 2], ["trampleHpPct", 0], ["pursuitDamagePct", 20]]) {
  const spec = { rules: "v3.18", format: "s13", n: "brain17", s: "brain17", seed: "AAAA-BBBB-CCCC", set: { [`game.${k}`]: v } }, back = W.fromQuery(W.toQuery(spec));
  ok(W.rulesFor(back).game[k] === v && W.problem(back) === null, `a watch link carries ${k} ${v} on its own`);
}

// ---------------------------------------------------------------- 2. The words
const L4 = { hunker: "When braced, takes 4 less from each hit instead of 2.", quickDraw: "When braced, shoots back at the first enemy each turn that hits it from 2 or 3 hexes away: 25% of its own Strength.",
  trample: "When braced, the first enemy to hit it from next to it each turn takes 15% of the HP it has left, then they swap hexes.", pursuit: "When braced, an enemy stepping away from it is Pursued: 1 Stamina down next turn." };
for (const k in L4) ok(AB.brace(V318, k).text === L4[k], `${k}: ${AB.brace(V318, k).text}`);
ok(AB.brace(V318, "hunker").name === "Hunker Down" && AB.brace(V318, "quickDraw").name === "Quick Draw", "their names");
const OLD = { zone: "When braced, projects Mark: enemies that step next to it stop.", fullStamina: "Its brace costs no Stamina next turn.", trample: "When braced, the first enemy to hit it in melee each turn takes 25% of its Strength, then they swap hexes.", pursuit: "When braced, an enemy stepping away from it takes 20% of its Strength and is Pursued: 1 Stamina down next turn." };
for (const k in OLD) ok(AB.brace(V317, k).text === OLD[k], `v3.17 keeps its ${k} line: ${AB.brace(V317, k).text}`);

// ---------------------------------------------------------------- Positions (the 13v13 field)
/** North's unit N-A (card `a`) to act, against South's `foes` ([id, card]); `place` puts units on hexes. */
function setup(rs, a, foes, place, opt) {
  const o = opt || {}, L = (cards) => cards.map(([id, card]) => ({ id, card }));
  const st = E.newMatch(rs, { first: "N", size: 13, lineups: { N: L([["A", a]].concat(o.friends || [])), S: L(foes) } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in place) U(st, uid).hex = place[uid];
  for (const uid of o.braced || ["S-T"]) U(st, uid).braced = true;
  for (const uid in o.hp || {}) U(st, uid).hp = o.hp[uid];
  for (const u of st.units) { u.sp = u.uid === "N-A" && o.fire ? "charged" : "used"; u.done = false; u.moved = 0; u.stam = E.card(st, u).stamina !== undefined ? E.card(st, u).stamina : st.rs.game.stamina; }
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  return st;
}
const F = E.fieldOf(setup(V318, "HM", [["T", "HM"]], {}));
const line = (() => {   // five hexes in a straight line in mid-field, no flag near
  for (const a of F.CELLSET) for (const b of F.NBRS[a]) { const l = [a, b]; for (let i = 0; i < 3; i++) { const c = F.hexBehind(l[i], l[i + 1]); if (!c) break; l.push(c); } if (l.length === 5 && l.every((h) => F.NBRS[h].length === 6 && F.dist(h, F.FLAG.N) >= 4 && F.dist(h, F.FLAG.S) >= 4)) return l; }
})();
ok(!!line, "a five-hex line in mid-field"); const [H0, H1, H2, H3, H4] = line;
const dice = E.dieCases(setup(V318, "HM", [["T", "HM"]], {})).map(([d]) => d);
const flat = dice.find((d) => { const st = setup(V318, "HM", [["T", "HM"]], { "N-A": H0, "S-T": H1 }, { braced: [] }); return E.applyDie(st, 10, d, 0) === 10; });
/** Attack (or fire at) S-T: the HP each unit lost; `.st`, `.log` too. */
function go(st, die, act) {
  const hp = Object.fromEntries(st.units.map((u) => [u.uid, u.hp]));
  const r = E.act(st, act || { type: "attack", uid: "N-A", target: "S-T" }, () => (die === undefined ? flat : die));
  if (!r.ok) throw new Error(r.error);
  return Object.assign((uid) => hp[uid] - U(st, uid).hp, { st, log: st.log[st.log.length - 1].text });
}
const FIRE = { type: "special", uid: "N-A", target: "S-T" };
const at = (st) => E.options(st, "N-A").attacks.find((x) => x.target === "S-T");

// ---------------------------------------------------------------- 3. Hunker Down
for (const [a, d, old, now] of [["HM", H1, 6, 4], ["LM", H1, 5, 3], ["LR", H3, 3, 1], ["HR", H3, 7, 5]]) for (const [rs, want] of [[V317, old], [V318, now]]) {
  const got = go(setup(rs, a, [["T", "HR"]], { "N-A": H0, "S-T": d }))("S-T");
  ok(got === want, `${rs.id}: ${a} on a braced Heavy Ranged ${want} (${got})`);
}
{ const st = setup(V318, "HM", [["T", "HR"]], { "N-A": H0, "S-T": H1 }), b = E.breakdown(st, U(st, "N-A"), U(st, "S-T"), H0).detail;
  ok(b.brace === 4, `never both reductions (${b.brace})`);
  const a = at(st), p = UI.attackPreview(st, U(st, "N-A"), U(st, "S-T"), a), txt = JSON.stringify(p);
  ok(/Hunker Down: a braced Heavy Ranged takes 4 less/.test(txt), "the Brace row says Hunker Down, 4"); }
for (const rs of BOTH) {   // Marks (3.8): North's Light Melee walks past a braced Heavy Ranged
  const st = setup(rs, "LM", [["T", "HR"]], { "N-A": H0, "S-T": H2 }), z = E.zoneFor(st, "N");
  const past = z.has(H1);
  ok(past === (rs === V317), `${rs.id}: a braced Heavy Ranged ${rs === V317 ? "projects a Mark" : "projects none"}`);
}

// ---------------------------------------------------------------- 4. Quick Draw
for (const [name, a, d, fire, fires] of [["a shot from 3 hexes", "LR", H3, 0, 1], ["a shot from 2 hexes", "LR", H2, 0, 1], ["a Reach attack", "LA", H2, 0, 1], ["Pierce from 3", "HR", H3, 0, 1], ["an attack from 4 hexes", "HR", H4, 0, 0], ["a hit from next to it", "LM", H1, 0, 0],
  ["a Javelin", "LA", H3, 1, 1], ["an Arrow Storm", "LR", H3, 1, 1], ["a Bullseye from 3", "HR", H3, 1, 1], ["a Bullseye from 4", "HR", H4, 1, 0]]) {
  if (d === H4 && V318.cards[a].range < 4 && !(fire && (V318.specials.bullseye || {}).maxRange >= 4)) continue;
  for (const rs of BOTH) {
    const st = setup(rs, a, [["T", "LR"]], { "N-A": H0, "S-T": d }, { fire, hp: { "S-T": 60 } });
    const pv = fire ? (E.options(st, "N-A").special.targets.find((x) => x.target === "S-T") || {}).quickDraw : at(st).quickDraw;
    const g = go(st, undefined, fire ? FIRE : undefined), want = rs === V318 && fires ? 2 : 0;
    ok(g("N-A") === want && !!(pv && pv.amount) === !!want && !!U(st, "S-T").quickDrawUsed === !!want, `${rs.id}, ${name}: ${want} back (${g("N-A")}, previewed ${pv && pv.amount})`);
    if (want) ok(/shoots back \(Quick Draw\) for 2/.test(g.log), "... and the log says so");
  }
}
{ // Once each enemy turn; a new brace readies it
  const st = setup(V318, "LR", [["T", "LR"]], { "N-A": H0, "S-T": H3, "N-B": H1 }, { friends: [["B", "LR"]], hp: { "S-T": 60 } });
  const g1 = go(st)("N-A"), g2 = go(st, undefined, { type: "attack", uid: "N-B", target: "S-T" })("N-B");
  ok(g1 === 2 && g2 === 0, `the first enemy only (${g1}, ${g2})`);
  const t = U(st, "S-T"); t.braced = false; st.toMove = "S"; t.done = false; t.stam = 3; st.cmd = 10;
  ok(E.act(st, { type: "brace", uid: "S-T" }).ok && !t.quickDrawUsed, "a new brace makes it ready"); }
{ // Flat: an enemy next to the archer doesn't halve it; Armor doesn't either
  const st = setup(V318, "HR", [["T", "LR"]], { "N-A": H0, "S-T": H3, "N-B": H4 }, { friends: [["B", "HM"]], hp: { "S-T": 60 } });
  ok(go(st)("N-A") === 2, "not halved by an enemy next to the archer, nor cut by Armor"); }
{ const st = setup(V318, "HR", [["T", "LR"]], { "N-A": H0, "S-T": H3 }, { hp: { "S-T": 1 } }), a = at(st), g = go(st);
  ok(!a.quickDraw && U(st, "S-T").hp <= 0 && g("N-A") === 0, "a removed archer never draws, and the sheet doesn't promise it"); }
{ const st = setup(V318, "LR", [["T", "LR"], ["B", "LR"]], { "N-A": H0, "S-T": H3 }, { hp: { "S-T": 60, "N-A": 2 } });
  const a = at(st), txt = JSON.stringify(UI.attackPreview(st, U(st, "N-A"), U(st, "S-T"), a)); go(st);
  ok(a.quickDraw.removes && /removes your/.test(txt) && U(st, "N-A").hp <= 0 && st.result && st.result.winner === "S", "Quick Draw removes the last enemy: the sheet warns, the match ends"); }
{ // Its own Stamina: like any other brace (3.14)
  const next = (rs) => { const st = setup(rs, "HM", [["T", "LR"]], { "S-T": H3 }); return E.nextStamina(st, U(st, "S-T")); };
  ok(next(V317) - next(V318) === 1, `a braced Light Ranged starts 1 Stamina lower than on v3.17 (${next(V317)}, ${next(V318)})`); }
// Only the aimed unit reacts: a Light Ranged behind a skewered enemy, or in an Arc Hit's arc
for (const [a, place] of [["HA", { "N-A": H0, "S-T": H1, "S-B": H2 }], ["HM", { "N-A": H0, "S-T": H1, "S-B": F.arcOf(H0, H1)[0] }]]) {
  const st = setup(V318, a, [["T", "LM"], ["B", "LR"]], place, { braced: ["S-B"], fire: 1, hp: { "S-T": 60, "S-B": 60 } }), g = go(st, undefined, FIRE);
  ok(g("S-B") > 0 && g("N-A") === 0 && !U(st, "S-B").quickDrawUsed, `${a}'s special: the archer that wasn't aimed at never draws (hit for ${g("S-B")})`);
}

// ---------------------------------------------------------------- 5. Trample
{ const st = setup(V318, "HM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }), t = U(st, "S-T");
  for (const [left, want] of [[23, 3.5], [18, 2.5], [9, 1.5], [3, 0.5], [0.5, 0.5]]) ok(E.trampleAmount(st, t, left) === want, `${left} HP left: ${want} (${E.trampleAmount(st, t, left)})`); }
for (const [a, d] of [["HM", H1], ["LM", H1], ["HA", H1], ["LR", H1], ["HR", H1]]) for (const hp of [28, 14, 9]) for (const die of dice) {
  const st = setup(V318, a, [["T", "HC"]], { "N-A": H0, "S-T": d }, { hp: { "S-T": hp, "N-A": 40 } }), p = at(st).trample, g = go(st, die), left = U(st, "S-T").hp;
  const want = left > 0 ? Math.max(0.5, E.half(left * 0.15)) : 0;
  if (g("N-A") !== want || (left > 0 && !(p && p.low <= want && want <= p.high && U(st, "N-A").hex === H1 && U(st, "S-T").hex === H0))) ok(false, `v3.18 ${a} on a braced Heavy Cavalry at ${hp}, die ${die}: ${g("N-A")} (want ${want}, sheet ${p && p.low} to ${p && p.high})`);
  n++;
}
for (const a of ["HM", "HR", "LM"]) {   // the range's ends are both really dealt, and shown
  const amounts = dice.map((die) => { const st = setup(V318, a, [["T", "HC"]], { "N-A": H0, "S-T": H1 }, { hp: { "N-A": 40 } }); return go(st, die)("N-A"); });
  const st = setup(V318, a, [["T", "HC"]], { "N-A": H0, "S-T": H1 }), p = at(st).trample;
  ok(p.low === Math.min(...amounts) && p.high === Math.max(...amounts), `${a}: the sheet's range is exactly what can be dealt (${UI.trampleNum(p)})`);
  ok(JSON.stringify(UI.attackPreview(st, U(st, "N-A"), U(st, "S-T"), at(st))).includes(`Trample −${E.fmt(p.low)} to −${E.fmt(p.high)}`), `... and the row reads "Trample −${E.fmt(p.low)} to −${E.fmt(p.high)}"`);
}
for (const rs of BOTH) {
  const st = setup(rs, "LR", [["T", "HC"]], { "N-A": H0, "S-T": H1 }), g = go(st);
  ok(g("N-A") > 0 === (rs === V318), `${rs.id}: a shot from next to it ${rs === V318 ? "sets Trample off" : "doesn't"} (${g("N-A")})`);
  const s2 = setup(rs, "LR", [["T", "HC"]], { "N-A": H0, "S-T": H2 }), g2 = go(s2);
  ok(g2("N-A") === 0 && !U(s2, "S-T").trampleUsed, `${rs.id}: a shot from 2 hexes never does`);
  const s3 = setup(rs, "HM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }), g3 = go(s3)("N-A"), wants = rs === V317 ? E.half(V317.cards.HC.str * V317.game.trampleDamagePct / 100) : E.trampleAmount(s3, U(s3, "S-T"), U(s3, "S-T").hp);
  ok(g3 === wants, `${rs.id}: Heavy Melee tramples back for ${wants} (${g3})`);
}
{ const st = setup(V318, "HM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }, { hp: { "N-A": 1 } }), a = at(st); go(st);
  ok(a.trample.removes && U(st, "N-A").hp <= 0 && st.result && st.result.winner === "S", "Trample removes the last enemy: the sheet says so, the match ends"); }
{ const st = setup(V318, "HA", [["T", "HC"]], { "N-A": H0, "S-T": H1 }, { fire: 1 }), p = E.options(st, "N-A").special.targets.find((x) => x.target === "S-T"), g = go(st, undefined, FIRE);
  ok(p.trample && p.trample.low === p.trample.high && p.trample.amount === g("N-A"), `a special shows one number, the one dealt (${p.trample && p.trample.amount}, ${g("N-A")})`); }

{ // Each number switches its own change off: the old Trample, no Quick Draw, the shared 2
  const off = (k, v) => { const r = clone(V318); r.game[k] = v; return r; };
  ok(go(setup(off("trampleHpPct", 0), "HM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }))("N-A") === go(setup(V317, "HM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }))("N-A"), "trampleHpPct 0: v3.17's Trample");
  const q = setup(off("quickDrawPct", 0), "LR", [["T", "LR"]], { "N-A": H0, "S-T": H3 }); ok(go(q)("N-A") === 0 && !U(q, "S-T").quickDrawUsed, "quickDrawPct 0: no Quick Draw");
  ok(go(setup(off("hunkerReduction", 2), "HM", [["T", "HR"]], { "N-A": H0, "S-T": H1 }))("S-T") === 6, "hunkerReduction 2: a plain brace"); }

// ---------------------------------------------------------------- 6. The fort (4.5): a holder attacking from its own flag
{ const fl = F.FLAG.N, n1 = F.NBRS[fl][0], n3 = [...F.CELLSET].find((h) => F.dist(h, fl) === 3 && E.canAttackFrom(setup(V318, "LR", [["T", "LR"]], { "N-A": fl, "S-T": h }), U(setup(V318, "LR", [["T", "LR"]], { "N-A": fl, "S-T": h }), "N-A"), fl, { hex: h, team: "S", uid: "S-T", card: "LR", hp: 1 }));
  const run = (a, t, hex) => { const st = setup(V318, a, [["T", t]], { "N-A": fl, "S-T": hex }, { hp: { "S-T": 60 } }); const before = E.effHp(st, U(st, "N-A")), b = E.breakdown(st, U(st, "N-A"), U(st, "S-T"), fl).detail, p = at(st), g = go(st); return { lost: before - E.effHp(st, U(st, "N-A")), t: U(st, "S-T"), b, p, log: g.log }; };
  ok(E.isHolder(setup(V318, "LR", [["T", "LR"]], { "N-A": fl }), U(setup(V318, "LR", [["T", "LR"]], { "N-A": fl }), "N-A")), "a unit on its flag holds it");
  const q = run("LR", "LR", n3); ok(q.lost === 0 && !q.t.quickDrawUsed && q.p.quickDraw && q.p.quickDraw.fort, "no Quick Draw, not used up, the sheet says why");
  const t = run("HM", "HC", n1); ok(t.lost === 0 && !t.t.trampleUsed && t.p.trample && t.p.trample.fort, "no Trample, not used up");
  const h = run("HM", "HR", n1); ok(h.b.brace === 2 && !h.b.hunker, `Hunker Down takes only the shared 2 (${h.b.brace})`); }

// ---------------------------------------------------------------- 7. Evade (6.5), Breakaway (6.17)
{ const st = setup(V318, "LM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }), g = go(st), u = U(st, "N-A");
  ok(g("N-A") > 0 && u.evadeFrom === "S-T" && Object.keys(E.options(st, "N-A").moves).length > 0, "an attacker that survives Trample may still evade"); }
{ let done = false;   // a Light Cavalry riding past a braced archer and a braced Heavy Ranged
  for (const via of F.NBRS[H1]) for (const [b, card] of [["quickDraw", "LR"], ["hunker", "HR"]]) {
    if (done === 2 || line.includes(via)) continue;
    const mk = (rs) => setup(rs, "LC", [["T", "HM"], ["B", card]], { "N-A": H0, "S-T": H3, "S-B": H1 }, { fire: 1, braced: ["S-B"], hp: { "S-B": 60, "S-T": 60 } });
    const st = mk(V318), act = Object.assign({}, FIRE, { taps: [H1] }); let g;
    try { g = go(st, undefined, act); } catch (e) { continue; }
    if (!(g("S-B") > 0)) continue;
    const g17 = go(mk(V317), undefined, act);
    ok(g("N-A") === 0 && !U(st, "S-B").quickDrawUsed, `Breakaway: a braced ${card} hit on the way never reacts`);
    if (card === "HR") { ok(g17("S-B") > g("S-B"), `... but Hunker Down still counts (${g17("S-B")} on v3.17, ${g("S-B")} on v3.18)`); done = 2; }
  }
  ok(done === 2, "a Breakaway past a braced Heavy Ranged was found"); }

// ---------------------------------------------------------------- 8. Pursuit without damage; the Stamina floor (2.12)
for (const rs of BOTH) {
  const st = setup(rs, "LM", [["T", "LC"]], { "N-A": H0, "S-T": H1 }), hp = U(st, "N-A").hp;
  const to = Object.keys(E.options(st, "N-A").moves).find((h) => F.dist(h, H1) === 2);
  const r = E.act(st, { type: "move", uid: "N-A", to }), lost = hp - U(st, "N-A").hp, log = st.log[st.log.length - 1].text, base = st.rs.game.stamina;
  ok(r.ok && (lost > 0) === (rs === V317) && /pursues/.test(log) && !/for 0/.test(log), `${rs.id}: stepping away costs ${lost} HP; "${log.split("; ").pop()}"`);
  ok(E.nextStamina(st, U(st, "N-A")) === (V318.cards.LM.stamina || base) - 1, `${rs.id}: Pursued, 1 Stamina down next turn`);
  U(st, "N-A").braced = true;
  ok(E.nextStamina(st, U(st, "N-A")) === Math.max(1, (V318.cards.LM.stamina || base) - 2), `${rs.id}: with brace tiredness, 2 down (never under 1)`);
}

// ---------------------------------------------------------------- 8b. Trample's number on the closed attack sheet (F069-1)
for (const [rs, a, hp] of [[V318, "HM", 28], [V318, "LM", 28], [V318, "HR", 9], [V317, "HM", 28]]) {
  const st = setup(rs, a, [["T", "HC"]], { "N-A": H0, "S-T": H1 }, { hp: { "S-T": hp } }), o = at(st), pv = UI.attackPreview(st, U(st, "N-A"), U(st, "S-T"), o), t = pv.target.stats.find((x) => x.label === "Trample");
  ok(t && t.red && t.key === "swap" && t.val === UI.trampleNum(o.trample) && pv.target.stats.indexOf(t) > pv.target.stats.findIndex((x) => x.key === "brace"), `${rs.id}: ${a} at a braced Heavy Cavalry sees Trample in red after Armor and Brace (${t && t.val})`);
  U(st, "S-T").trampleUsed = true; const o2 = at(st);
  ok(!UI.attackPreview(st, U(st, "N-A"), U(st, "S-T"), o2).target.stats.some((x) => x.label === "Trample"), `${rs.id}: ... and not once it is used up`);
}
{ const st = setup(V318, "HR", [["T", "HC"]], { "N-A": H0, "S-T": H3 }); ok(!UI.attackPreview(st, U(st, "N-A"), U(st, "S-T"), at(st)).target.stats.some((x) => x.label === "Trample"), "no Trample number on a shot from further away"); }

// ---------------------------------------------------------------- 9. The bot (model.quickDrawBrace) and the lab
const B17 = DEFAULT_BRAINS.brain17;
ok(typeof B17.model.quickDrawBrace === "number" && BRAIN_LABELS["model.quickDrawBrace"], "Brain 17 has quickDrawBrace, with its line on the Opponent tab");
ok(!("quickDrawBrace" in DEFAULT_BRAINS.brain16.model), "Brain 16 doesn't (frozen)");
{ const r = W.brainFromSpec("brain17:quickDrawBrace=3"); ok(r.brain.model.quickDrawBrace === 3, "a watch link carries it"); }
{ const worth = (rs, foe, tweak) => { const st = setup(rs, "LR", [["T", foe]], { "N-A": H0, "S-T": H4 }, { braced: ["N-A"] }); if (tweak) tweak(st); const v = (q) => { const B = clone(B17); B.model.quickDrawBrace = q; return Bot.value5(st, "N", B); }; return Math.round((v(1) - v(0)) * 100) / 100; };
  const one = 2 * B17.model.hp;
  ok(worth(V318, "HR") === one && worth(V318, "LA") === one, `a braced archer in reach of a shot or a Reach attack is worth its Quick Draw (${worth(V318, "HR")})`);
  ok(worth(V318, "HM") === 0, "... of melee only, nothing");
  // The Editor's three conditions (F069-2), each on its own: a second enemy, or a change to the first, switches the value off
  const worth2 = (foe2, hex2, foe1, tweak) => { const st = setup(V318, "LR", [["T", foe1 || "HR"], ["Z", foe2]], { "N-A": H0, "S-T": H4, "S-Z": hex2 }, { braced: ["N-A"] }); if (tweak) tweak(st); const v = (q) => { const B = clone(B17); B.model.quickDrawBrace = q; return Bot.value5(st, "N", B); }; return Math.round((v(1) - v(0)) * 100) / 100; };
  const ring = (d) => Object.keys(F.NBRS).filter((h) => F.dist(h, H0) === d && h !== H4), farOff = Object.keys(F.NBRS).sort((a, b) => F.dist(b, H0) - F.dist(a, H0))[0];
  ok(worth2("HM", farOff) === one, `baseline: a far-off Heavy Melee changes nothing (${worth2("HM", farOff)})`);
  ok(worth(V318, "HR", (st) => { U(st, "N-A").hp = 1; }) === 0, "condition 1: an archer the hit would remove is worth nothing braced");
  ok(worth(V318, "HR", (st) => { U(st, "S-T").hex = farOff; }) === 0, "condition 1: no enemy that could hit it next turn, nothing");
  ok(worth2("LM", ring(4)[0]) === 0 && worth2("LC", ring(4)[0]) === 0, "condition 2: a Light Melee or Light Cavalry that could get next to it, nothing, whoever else could shoot");
  ok(worth2("HM", ring(4)[0]) === one, "condition 2: ... a Heavy Melee the same 4 hexes away can't get there, so it doesn't matter");
  { const slow = clone(V318), melee = clone(V318), warm = (st) => { U(st, "S-T").sp = "warm"; }; slow.cards.LA.cap = 1; melee.cards.LA.trait = "none";
    ok(worth(slow, "LA") === 0 && worth(slow, "LA", warm) === one, "condition 1: a warmed Javelin counts from 3 hexes, where Reach alone falls short");
    ok(worth(melee, "LA") === 0 && worth(melee, "LA", warm) === one, "condition 2: a melee unit with its Javelin warmed counts as ranged, without it as melee"); }
  ok(worth(V318, "HR", (st) => { U(st, "S-T").hex = H3; }) === 0 && worth2("HR", ring(3)[0]) === 0 && worth2("LA", ring(2)[0]) === 0, "condition 3: an enemy within the archer's own range, nothing (it gives up a shot)");
  { const storm = (hp) => worth(V318, "LR", (st) => { U(st, "S-T").sp = "warm"; U(st, "N-A").hp = hp; }), plain = (hp) => worth(V318, "LR", (st) => { U(st, "N-A").hp = hp; }), hps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    ok(storm(12) === one && hps.some((x) => plain(x) === one && storm(x) === 0), "condition 1: a warmed Arrow Storm counts, at its own harder hit"); }
  ok(B17.perFormat[5].quickDrawBrace === 0 && Object.keys(B17.perFormat[5]).length === 1, "0 at 5v5");
  ok(worth(V318, "HR", (st) => { U(st, "S-T").attackedThis = true; }) === 0, "... of a reloading Heavy Ranged, nothing");
  ok(worth(V318, "HR", (st) => { U(st, "N-A").quickDrawUsed = true; }) === 0 && worth(V318, "HR", (st) => { U(st, "N-A").braced = false; }) === 0, "... used up or not braced, nothing");
  ok(worth(V317, "HR") === 0, "... and nothing on v3.17"); }
{ const { MEASURES } = require("../../sims/lab/measures.js"), run = (st, act) => { const m = MEASURES.braces_by_unit.make({ E, aTeam: "N" }); const c = { action: act }; m.before(st, c); const r = E.act(st, act, () => flat); m.after(st, c, r); return Object.fromEntries(Object.entries(m.end(st)).filter(([, v]) => v)); };
  const shoot = { type: "attack", uid: "N-A", target: "S-T" }, same = (x, y, m) => ok(JSON.stringify(x) === JSON.stringify(y), `braces_by_unit, ${m}: ${JSON.stringify(x)}`);
  same(run(setup(V318, "LR", [["T", "LR"]], { "N-A": H0, "S-T": H3 }), shoot), { bu_b_LR_hit_mid: 1, bu_b_LR_fired: 1, bu_b_LR_dealt: 2 }, "Quick Draw");
  same(run(setup(V318, "HM", [["T", "HM"]], { "N-A": H0, "S-T": H1 }), shoot), { bu_b_HM_hit_adj: 1, bu_b_HM_fired: 1, bu_b_HM_dealt: 2 }, "Parry");
  same(run(setup(V318, "HM", [["T", "HC"]], { "N-A": H0, "S-T": H1 }, { hp: { "N-A": 1 } }), shoot), { bu_b_HC_hit_adj: 1, bu_b_HC_fired: 1, bu_b_HC_dealt: 3.5, bu_b_HC_removed: 1 }, "Trample");
  same(run(setup(V318, "HR", [["T", "HR"]], { "N-A": H0, "S-T": H3 }, { hp: { "S-T": 2 } }), shoot), { bu_b_HR_hit_mid: 1, bu_b_HR_lost: 1 }, "a braced unit removed");
  { const st = setup(V318, "LM", [["T", "LC"]], { "N-A": H0, "S-T": H1 }), to = Object.keys(E.options(st, "N-A").moves).find((h) => F.dist(h, H1) === 2); same(run(st, { type: "move", uid: "N-A", to }), { bu_b_LC_fired: 1 }, "Pursuit"); }
  { const st = setup(V318, "LM", [["T", "HA"]], { "N-A": H0, "S-T": H2 }); same(run(st, { type: "move", uid: "N-A", to: H1 }), { bu_b_HA_fired: 1, bu_b_HA_dealt: 2 }, "Set Spear"); }
  same(run(setup(V318, "LM", [["T", "HA"]], { "N-A": H0, "S-T": H4 }, { braced: ["N-A"] }), { type: "end" }), { bu_a_LM_turns: 1, bu_a_LM_braced: 1 }, "a turn ended braced"); }

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} v3.18 checks passed.`);
process.exit(fails ? 1 : 0);
