// @test job=board quick=yes release=yes night=no browser
// Phone fit checks (Brief 025, Approved UI v5): the play screen at 393 × 665 in a headless browser.
// - under 900 px the play screen has no title bar and no "Pull up for the key" tab;
// - the unit bar is the same height (63 px) with nothing tapped, a unit tapped, a move previewed, an enemy tapped and a
//   unit warming up (Brief 026: one tap); the top bar is 84 px and the action panel 116 px;
// - with an attack, special or flag-pull sheet open, the unit bar is hidden;
// - no action button's label wraps or spills out of its button, for any unit and state;
// - every special's name in the newest preset fits its idle Special button on one line.
// node tests/test_phone.js   (needs Playwright with Chromium, as sims/lab/board_check.js does)
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

// Runs in the page: a 7v7 on the newest preset (or `rsId`), North human, South bot, units at `place`.
function setup(arg) {
  const G = window.GGShots, { App, E, D } = G, BR = window.GGBrain;
  const base = arg.rsId ? D.PRESETS.find((p) => p.id === arg.rsId) : D.PRESETS[D.PRESETS.length - 1];
  const rs = JSON.parse(JSON.stringify(base));
  const L = (list) => list.map(([id, card, fk]) => ({ id, card, fk: !!fk }));
  App.match = { id: "phone", started: new Date().toISOString(), rs, opts: { first: "N", players: { N: { type: "human" }, S: arg.south ? { type: "human" } : { type: "bot", brainId: "brain5" } }, names: { N: "North", S: "South" }, lineups: { N: L(arg.N), S: L(arg.S) }, seed: "phone", format: arg.format || "std7", size: arg.size }, brains: { S: BR.DEFAULT_BRAINS.brain5 || BR.DEFAULT_BRAINS.standard }, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st;
  for (const team of ["N", "S"]) {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  for (const uid in arg.place) E.unitByUid(st, uid).hex = arg.place[uid];
  for (const uid of arg.charged || []) E.unitByUid(st, uid).sp = "charged";
  if (arg.south) { E.act(st, { type: "end" }); App.match.actions = JSON.parse(JSON.stringify(st.actions)); }
  G.resetUi(); document.getElementById("fieldscroll").scrollTop = 0; G.show("play");
}
const LINE = [["HM", "HM", true], ["HM2", "HM"], ["LM", "LM"], ["HR", "HR"], ["LR", "LR"], ["HA", "HA"], ["LA", "LA"]];
const PLACE = { "N-HM": "E4", "N-HM2": "D9", "N-LM": "G9", "N-HR": "E7", "N-LR": "C9", "N-HA": "F6", "N-LA": "D7",
  "S-HM": "E16", "S-HM2": "B10", "S-LM": "B9", "S-HR": "H13", "S-LR": "G10", "S-HA": "G12", "S-LA": "C14" };
const BASE = { N: LINE, S: LINE, place: PLACE };

// Heights and what is shown, read in the page.
const measure = () => {
  const vis = (e) => !!e && !e.hidden && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
  const h = (id) => { const e = document.getElementById(id); return vis(e) ? Math.round(e.getBoundingClientRect().height * 10) / 10 : 0; };
  return { top: h("topbar"), unitbar: h("unitbar"), panel: h("actions"), field: h("fieldwrap"),
    title: vis(document.querySelector("#topbar .tb-title")), keytab: !!document.getElementById("keytab") || [...document.querySelectorAll("#fieldwrap *")].some((e) => vis(e) && /Pull up for the key/.test(e.textContent) && !e.children.length),
    menu: vis(document.getElementById("menubtn")) };
};
// Every action button's label: one line, inside its button.
const labels = () => [...document.querySelectorAll("#actions .act")].filter((b) => b.offsetWidth).map((b) => {
  const spans = [...b.querySelectorAll(":scope > span:not(.go-text), .go-1, .go-2")];
  const br = b.getBoundingClientRect();
  const bad = spans.filter((s) => { const rs = s.getClientRects(), r = s.getBoundingClientRect(); return rs.length > 1 || r.height > parseFloat(getComputedStyle(s).fontSize) * 1.6 || r.left < br.left - 0.5 || r.right > br.right + 0.5; });
  return bad.length ? `${b.dataset.act}: "${bad.map((s) => s.textContent.trim()).join(" / ")}"` : null;
}).filter(Boolean);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App);
  const fonts = await page.evaluate(async () => {
    try { await Promise.all(['600 11px "IBM Plex Sans"', '600 15px "IBM Plex Sans"', '700 17px "Barlow Condensed"', '700 14px "Barlow Condensed"'].map((f) => document.fonts.load(f))); } catch (e) { /* offline */ }
    return document.fonts.check('600 11px "IBM Plex Sans"');
  });
  console.log(`web fonts ${fonts ? "loaded" : "NOT loaded (label widths measured with fallback fonts)"}`);
  const go = async (arg, fn) => { await page.evaluate(setup, arg); if (fn) await page.evaluate(fn); await page.waitForTimeout(30); return page.evaluate(measure); };

  // ---- No title bar, no key tab; the menu button is on the field ----
  const m0 = await go(BASE);
  ok(!m0.title, "phone: no title bar on the play screen");
  ok(!m0.keytab, "phone: no 'Pull up for the key' tab on the field");
  ok(m0.menu, "phone: the Options button is on the field");
  ok(m0.top === 84, `phone: top bar 84 px (got ${m0.top})`);
  ok(m0.panel === 116, `phone: action panel 116 px (got ${m0.panel})`);

  // ---- The unit bar keeps one height ----
  const states = {
    "nothing tapped": null,
    "unit tapped": () => { const G = window.GGShots; G.App.ui.sel = "N-LR"; G.render(); },
    "move previewed": () => { const G = window.GGShots; G.App.ui.sel = "N-LR"; G.render(); G.onBoardTap("C10"); },
    "enemy tapped": () => { const G = window.GGShots; G.onBoardTap("H13"); },
    "warming up": () => { const G = window.GGShots; G.App.ui.sel = "N-LR"; G.render(); document.querySelector('#actions [data-act="special"]').click(); },
    "can't move": () => { const G = window.GGShots; G.E.unitByUid(G.App.st, "N-HM2").stam = 0; G.App.ui.sel = "N-HM2"; G.render(); }
  };
  for (const name in states) {
    const m = await go(BASE, states[name]);
    ok(m.unitbar === 63, `phone: unit bar 63 px with ${name} (got ${m.unitbar})`);
    ok(m.field === 402, `phone: field 402 px with ${name} (got ${m.field})`);
  }
  const ghost = await page.evaluate(() => window.GGShots.App.ui.ghost);
  ok(ghost === null, "harness: the last state left no ghost behind");

  // ---- A preview sheet takes the unit bar's place ----
  const sheets = {
    attack: () => { const G = window.GGShots; G.App.ui.sel = "N-LM"; G.App.ui.armed = "attack"; G.render(); G.onBoardTap("G10"); },
    special: () => { const G = window.GGShots; G.E.unitByUid(G.App.st, "N-LM").sp = "charged"; G.App.ui.sel = "N-LM"; G.App.ui.armed = "special"; G.render(); G.onBoardTap("G10"); },
    "flag pull": () => { const G = window.GGShots; G.E.unitByUid(G.App.st, "N-HM2").hex = "D16"; G.E.unitByUid(G.App.st, "S-HM").hex = "B15"; G.App.ui.sel = "N-HM2"; G.render(); G.onBoardTap("E17"); }
  };
  for (const name in sheets) {
    const m = await go(BASE, sheets[name]);
    const want = name === "special" ? "v6" : "v5";   // Brief 026: the special has its own gold sheet (Approved UI v6)
    const kind = await page.evaluate((w) => { const s = window.GGShots.App.ui.sheet; const el = document.getElementById("sheet"); return s && !el.hidden && el.classList.contains(w) ? s.kind : null; }, want);
    ok(!!kind, `phone: the ${name} sheet opens in the ${want} layout (${kind})`);
    ok(m.unitbar === 0, `phone: unit bar hidden under the ${name} sheet (got ${m.unitbar})`);
    const names = await page.evaluate(() => [...document.querySelectorAll("#sheet .nb, #sheet .nb6")].map((e) => { const nm = e.querySelector(".nm, .nm6"); return nm && nm.scrollWidth <= nm.clientWidth + 0.5 && e.getBoundingClientRect().left >= 0 && e.getBoundingClientRect().right <= innerWidth; }));
    ok(names.length === 2 && names.every(Boolean), `phone: both names in the ${name} sheet show in full`);
  }
  // Closing a card opened from the sheet goes back to the preview.
  await go(BASE, sheets.attack);
  await page.click('#sheet .nb[data-uid="S-LR"]');
  ok(await page.evaluate(() => window.GGShots.App.ui.sheet.kind === "info"), "a name in the sheet opens that unit's card");
  await page.click('#sheet [data-act="sheet-close"]');
  ok(await page.evaluate(() => window.GGShots.App.ui.sheet.kind === "attack"), "closing that card returns to the attack preview");

  // ---- No label wraps, for any unit and state ----
  const bad = [];
  const cards = ["HM", "LM", "HR", "LR", "HA", "LA"];
  for (const code of cards) {
    const uid = code === "HM" ? "N-HM2" : "N-" + code;
    const runs = {
      idle: `G.App.ui.sel = "${uid}"; G.render();`,
      warming: `G.App.ui.sel = "${uid}"; G.render(); document.querySelector('#actions [data-act="special"]').click();`,
      charged: `G.E.unitByUid(G.App.st, "${uid}").sp = "charged"; G.App.ui.sel = "${uid}"; G.render();`,
      row: `G.E.unitByUid(G.App.st, "${uid}").sp = "charged"; G.App.ui.sel = "${uid}"; G.render(); document.querySelector('#actions [data-act="special"]').click();`,
      rowNone: `G.E.unitByUid(G.App.st, "${uid}").sp = "charged"; G.E.unitByUid(G.App.st, "${uid}").hex = "A6"; G.App.ui.sel = "${uid}"; G.render(); document.querySelector('#actions [data-act="special"]').click();`,
      rowWarmed: `G.E.unitByUid(G.App.st, "${uid}").sp = "charged"; G.E.unitByUid(G.App.st, "${uid}").hex = "A6"; G.App.ui.sel = "${uid}"; G.render(); document.querySelector('#actions [data-act="special"]').click(); document.querySelector('#actions [data-act="sp-warm"]').click();`,
      braced: `G.App.ui.sel = "${uid}"; G.act({ type: "brace", uid: "${uid}" }); G.App.ui.sel = "${uid}"; G.render();`,
      used: `G.E.unitByUid(G.App.st, "${uid}").sp = "used"; G.App.ui.sel = "${uid}"; G.render();`,
      enemy: `G.onBoardTap(G.E.unitByUid(G.App.st, "S-${code}").hex);`,
      confirmEnd: `G.App.ui.sel = "${uid}"; G.App.ui.confirmEnd = true; G.render();`
    };
    for (const k in runs) {
      await go(BASE, new Function(`const G = window.GGShots; ${runs[k]}`));
      for (const b of await page.evaluate(labels)) bad.push(`${code} ${k}: ${b}`);
    }
  }
  for (const name in sheets) { await go(BASE, sheets[name]); for (const b of await page.evaluate(labels)) bad.push(`${name}: ${b}`); }
  await go(BASE, states["move previewed"]); for (const b of await page.evaluate(labels)) bad.push(`move: ${b}`);
  await go(BASE, () => { const G = window.GGShots; G.App.match.actions = []; G.rebuild(); G.resetUi(); G.App.ui.placements = {}; G.App.ui.deploySel = "N-HM"; G.show("play"); });
  for (const b of await page.evaluate(labels)) bad.push(`deploy: ${b}`);
  ok(!bad.length, `no action button's label wraps or spills at 393 px (${bad.length}):\n  ${bad.join("\n  ")}`);

  // ---- Every special's name fits its idle button ----
  const fit = [];
  for (const code of cards) {
    const uid = code === "HM" ? "N-HM2" : "N-" + code;
    await go(BASE, new Function(`const G = window.GGShots; G.App.ui.sel = "${uid}"; G.render();`));
    const r = await page.evaluate(() => { const b = document.querySelector('#actions [data-act="special"]'), s = b && b.querySelector(":scope > span"); if (!s) return null; const cs = getComputedStyle(b);
      const inner = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return { name: s.textContent, w: Math.round(s.getBoundingClientRect().width * 10) / 10, inner, lines: s.getClientRects().length }; });
    if (!r || r.lines !== 1 || r.w > r.inner) fit.push(`${code}: ${JSON.stringify(r)}`);
    else console.log(`  ${r.name}: ${r.w} of ${r.inner} px`);
  }
  ok(!fit.length, `every special's name fits its idle button on one line at 393 px:\n  ${fit.join("\n  ")}`);

  // ---- Brief 012 (decision D, E): 9v9 and 13v13 at 393 × 665 ----
  const hexPx7 = await (async () => { await go(BASE); return page.evaluate(() => { const svg = document.getElementById("board"); return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width * 60; }); })();
  const CAV = [["HC", "HC"], ["LC", "LC"], ["HM", "HM", true], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]];
  const C9 = { N: CAV, S: CAV, format: "s9", size: 9, charged: ["N-HC", "N-LC"], place: { "N-HC": "F9", "N-LC": "D9", "N-HM": "F4", "N-HA": "E6", "N-HR": "G6", "N-LR": "C6", "N-LA": "H7",
    "S-HC": "J18", "S-LC": "B17", "S-HM": "F20", "S-HA": "F14", "S-HR": "F12", "S-LR": "D12", "S-LA": "C13" } };
  const C13L = [["HC", "HC"], ["LC", "LC"], ["HM", "HM", true], ["HM2", "HM"], ["HA", "HA"], ["HA2", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"], ["LM", "LM"], ["LM2", "LM"]];
  const C13 = { N: C13L, S: C13L, format: "s13", size: 13, place: {} };
  for (const [lab, arg] of [["9v9", C9], ["13v13", C13]]) {
    const m = await go(arg);
    const px = await page.evaluate(() => { const svg = document.getElementById("board"); return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width * 60; });
    ok(Math.abs(px - hexPx7) < 1, `${lab}: hexes open at 7v7's size (${px.toFixed(1)} px, 7v7 ${hexPx7.toFixed(1)} px)`);
    ok(m.unitbar === 63 && m.field === 402 && m.top === 84 && m.panel === 116, `${lab}: the play screen's parts keep their heights (${JSON.stringify(m)})`);
    const hp = await page.evaluate(() => document.querySelectorAll("#board text.hp").length);
    ok(hp > 0, `${lab}: HP numbers show at the opening zoom (${hp})`);
  }
  // Charge and Breakaway: the end hexes and taps, then the gold sheet, with every label on one line
  const rideRuns = {
    "Charge armed": `G.App.ui.sel = "N-HC"; G.render(); document.querySelector('#actions [data-act="special"]').click();`,
    "Charge end hex": `G.App.ui.sel = "N-HC"; G.render(); document.querySelector('#actions [data-act="special"]').click(); G.App.ui.sheet = null; G.onBoardTap("F11");`,
    "Breakaway armed": `G.App.ui.sel = "N-LC"; G.render(); document.querySelector('#actions [data-act="special"]').click(); document.querySelector('#actions [data-act="sp-big"]') && document.querySelector('#actions [data-act="sp-big"]').click();`,
    "Breakaway two taps": `G.App.ui.sel = "N-LC"; G.render(); document.querySelector('#actions [data-act="special"]').click(); document.querySelector('#actions [data-act="sp-big"]') && document.querySelector('#actions [data-act="sp-big"]').click(); G.onBoardTap("D12"); G.onBoardTap("C13");`
  };
  for (const k in rideRuns) {
    await go(C9, new Function(`const G = window.GGShots; ${rideRuns[k]}`));
    for (const b of await page.evaluate(labels)) bad.push(`9v9 ${k}: ${b}`);
  }
  const two = await page.evaluate(() => { const G = window.GGShots, ui = G.App.ui; return { sheet: ui.sheet && ui.sheet.kind, target: ui.sheet && ui.sheet.target, taps: ui.ride && ui.ride.taps, v6: document.getElementById("sheet").classList.contains("v6") }; });
  ok(two.sheet === "special" && two.target === "S-LA" && JSON.stringify(two.taps) === '["D12"]' && two.v6, `9v9 Breakaway: tap D12 then C13 rides over D12 and strikes LA in the gold sheet (${JSON.stringify(two)})`);
  // F012-2 (Laws 6.17): the shading shrinks after each tap to where the next tap can reach (the engine's breakawayReach)
  const shade = await (async () => {
    await go(C9, new Function(`const G = window.GGShots; ${rideRuns["Breakaway armed"]}`));
    const read = () => page.evaluate(() => { const G = window.GGShots, st = G.App.st, E = G.E || window.Engine, lc = E.unitByUid(st, "N-LC"), r = G.App.ui.ride, s0 = r && r.strike && E.unitByUid(st, r.strike);
      const taps = r ? (s0 ? r.taps.concat([s0.hex]) : r.taps) : [];
      return { shown: [...document.querySelectorAll("#board polygon.reach")].map((p) => p.dataset.hex).sort().join(" "), engine: E.breakawayReach(st, lc, taps).sort().join(" ") }; });
    const before = await read();
    await page.evaluate(() => window.GGShots.onBoardTap("D12"));
    return { before, after: await read() };
  })();
  const n0 = shade.before.shown.split(" ").filter(Boolean).length, n1 = shade.after.shown.split(" ").filter(Boolean).length;
  ok(n0 > 0 && shade.before.shown === shade.before.engine, `9v9 Breakaway: before a tap the shading is the engine's reach (${n0} hexes)`);
  ok(shade.after.shown === shade.after.engine && n1 < n0, `9v9 Breakaway: after tapping D12 the shading shrinks to the engine's reach from D12 (${n0} → ${n1})`);
  await go(C9, new Function(`const G = window.GGShots; ${rideRuns["Breakaway two taps"]}`));
  await page.evaluate(() => document.querySelector('#sheet [data-act="special-confirm"], #actions [data-act="special-confirm"]').click());
  const fired = await page.evaluate(() => { const st = window.GGShots.App.st, a = st.actions[st.actions.length - 1]; return a && a.type === "special" ? a : null; });
  ok(fired && JSON.stringify(fired.taps) === '["D12"]' && fired.target === "S-LA", `9v9 Breakaway: the confirm fires the ride the sheet showed (${JSON.stringify(fired)})`);
  await go(C9, new Function(`const G = window.GGShots; ${rideRuns["Charge end hex"]}`));
  const ch = await page.evaluate(() => { const G = window.GGShots, ui = G.App.ui; return { from: ui.ride && ui.ride.from, sheet: ui.sheet && ui.sheet.target }; });
  ok(ch.from === "F11" && ch.sheet === "S-HR", `9v9 Charge: tapping the lit F11 picks the ride and its one target (${JSON.stringify(ch)})`);
  await page.evaluate(() => document.querySelector('#sheet [data-act="special-confirm"], #actions [data-act="special-confirm"]').click());
  const fc = await page.evaluate(() => { const st = window.GGShots.App.st, a = st.actions[st.actions.length - 1]; return a && a.type === "special" ? a : null; });
  ok(fc && fc.from === "F11", `9v9 Charge: the confirm rides to F11 (${JSON.stringify(fc)})`);
  ok(!bad.length, `no label wraps on the Cavalry screens at 393 px:\n  ${bad.join("\n  ")}`);

  // ---- Review of #47 ----
  const HA2 = { N: [["HM", "HM", true], ["HA", "HA"], ["HA2", "HA"], ["HR", "HR"], ["LR", "LR"], ["LM", "LM"], ["LA", "LA"]], S: LINE,
    place: { "N-HM": "E4", "N-HA": "F6", "N-HA2": "D9", "N-HR": "E7", "N-LR": "C9", "N-LM": "G9", "N-LA": "D7", "S-HM": "E16", "S-HM2": "E11", "S-LM": "B9", "S-HR": "H13", "S-LR": "G10", "S-HA": "G12", "S-LA": "C14" } };
  // Fix 1: a note (warming up, can't move) takes all of row 1 and never clips, with the longest names.
  const noteOf = () => { const n = document.querySelector("#unitbar .ub-note"), bar = document.getElementById("unitbar"); if (!n) return null;
    const r = n.getBoundingClientRect(), br = bar.getBoundingClientRect(), lh = parseFloat(getComputedStyle(n).lineHeight) || 11.5;
    return { text: n.textContent, clipped: n.scrollWidth > n.clientWidth + 0.5 || n.scrollHeight > n.clientHeight + 2, lines: Math.round(r.height / lh), inside: r.right <= br.right - 13 && r.bottom <= br.bottom, side: !!document.querySelector("#unitbar .ub-side") }; };
  for (const [lab, arg, uid] of [["Light Ranged", BASE, "N-LR"], ["Heavy Anti-Cavalry 2", HA2, "N-HA2"]]) {
    for (const [what, run] of [["warm-up", `G.App.ui.sel = "${uid}"; G.render(); document.querySelector('#actions [data-act="special"]').click();`], ["can't move", `G.E.unitByUid(G.App.st, "${uid}").stam = 0; G.App.ui.sel = "${uid}"; G.render();`],
      ["re-warm", `G.E.unitByUid(G.App.st, "${uid}").sp = "charged"; G.E.unitByUid(G.App.st, "${uid}").hex = "A6"; G.App.ui.sel = "${uid}"; G.render(); document.querySelector('#actions [data-act="special"]').click(); document.querySelector('#actions [data-act="sp-warm"]').click();`]]) {
      const m = await go(arg, new Function(`const G = window.GGShots; ${run}`)), nt = await page.evaluate(noteOf);
      ok(nt && !nt.clipped && nt.lines <= 2 && nt.inside && !nt.side, `${lab}, ${what}: the note shows in full across row 1, no hex or moves (${JSON.stringify(nt)})`);
      ok(m.unitbar === 63, `${lab}, ${what}: unit bar still 63 px (got ${m.unitbar})`);
      if (what === "can't move") ok(nt && nt.text === "No movement available this turn", `${lab}: "No movement available this turn" in full`);
      // Brief 026 §2: the only special note left is "Fires next turn · no attack or brace", for a first warm-up and a re-warm.
      if (what !== "can't move") ok(nt && nt.text === "Fires next turn · no attack or brace", `${lab}, ${what}: the warming note (${nt && nt.text})`);
    }
  }
  // Fix 2: field buttons are never covered: hidden under a sheet or the key drawer; otherwise their bottom sits a fixed
  // 116 px above whatever is under the field, so they move up if it grows.
  const fb = () => { const fw = document.getElementById("fieldwrap").getBoundingClientRect(), vis = (e) => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
    const sh = document.getElementById("sheet"), shTop = !sh.hidden && sh.parentNode.id === "fieldwrap" ? sh.getBoundingClientRect().top : Infinity;
    return ["menubtn", "namesbtn"].map((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return { id, vis: vis(e), covered: vis(e) && r.bottom > shTop, gap: Math.round((fw.bottom - r.bottom) * 10) / 10, inField: r.top >= fw.top && r.bottom <= fw.bottom }; }); };
  const under = { "attack sheet": sheets.attack, "special sheet": sheets.special, "flag-pull sheet": sheets["flag pull"],
    "key drawer": () => { const G = window.GGShots; G.App.ui.sel = "N-LR"; G.render(); G.onBoardTap("C10"); document.querySelector("[data-act=key-open]").click(); },
    "unit card": () => { const G = window.GGShots; G.App.ui.sel = "N-LR"; G.App.ui.sheet = { kind: "info", uid: "N-LR" }; G.render(); } };
  for (const k in under) { await go(BASE, under[k]); const b = await page.evaluate(fb); ok(b.every((x) => !x.vis), `field buttons hidden under the ${k} (${JSON.stringify(b)})`); }
  for (const [k, fn] of [["unit tapped", states["unit tapped"]], ["nothing tapped", null], ["deployment (taller bench)", () => { const G = window.GGShots; G.App.match.actions = []; G.rebuild(); G.resetUi(); G.App.ui.placements = {}; G.App.ui.deploySel = "N-HM"; G.show("play"); }]]) {
    await go(BASE, fn); const b = await page.evaluate(fb), nm = b.find((x) => x.id === "namesbtn");
    ok(b.every((x) => x.vis && x.inField && !x.covered) && nm.gap === 116, `${k}: field buttons shown, inside the field, hex names 116 px above what is under it (${JSON.stringify(b)})`);
  }
  // Brief 026 §1 (replaces 025's fix 3): no state bar on the Special button in any state.
  for (const sp of ["unused", "warm", "charged", "used"]) {
    await go(BASE, new Function(`const G = window.GGShots; G.E.unitByUid(G.App.st, "N-LR").sp = "${sp}"; G.App.ui.sel = "N-LR"; G.render();`));
    ok(await page.evaluate(() => !document.querySelector('#actions [data-act="special"] .spbar')), `Special ${sp}: no state bar`);
  }
  // F025-4: the visible handle bar is outside the card's tap area, with the longest name.
  await go(HA2, () => { const G = window.GGShots; G.App.ui.sel = "N-HA2"; G.render(); });
  const hit = await page.evaluate(() => { const s = document.querySelector("#unitbar .ub-handle span").getBoundingClientRect(), pts = [[s.left + 1, s.top + 1], [s.right - 1, s.bottom - 1], [s.left + s.width / 2, s.top + s.height / 2]];
    return pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.closest("[data-act]") ? e.closest("[data-act]").dataset.act : null; }); });
  ok(hit.every((a) => a === "key-open"), `Heavy Anti-Cavalry 2: the handle bar opens the key, not the card (${hit})`);
  // Fix 5: an Arc Hit by a South holder on E17: the attacker and every target scroll above the open sheet.
  await go({ N: LINE, S: LINE, south: true, place: { ...PLACE, "S-HM2": "E17", "S-HM": "B15", "N-HM2": "E16", "N-LM": "D16", "N-LA": "F16" } },
    () => { const G = window.GGShots; G.E.unitByUid(G.App.st, "S-HM2").sp = "charged"; G.App.ui.sel = "S-HM2"; G.App.ui.armed = "special"; G.render(); G.onBoardTap("E16"); });
  await page.waitForTimeout(900);
  const seen = await page.evaluate(() => { const sh = document.getElementById("sheet").getBoundingClientRect(), fw = document.getElementById("fieldwrap").getBoundingClientRect();
    return ["E17", "E16", "D16", "F16"].map((h) => { const r = document.querySelector(`#board [data-hex="${h}"]`).getBoundingClientRect(); return { h, ok: r.top >= fw.top - 1 && r.bottom <= sh.top + 1 }; }); });
  ok(seen.every((x) => x.ok), `Arc Hit from E17: the attacker and all three targets are above the sheet (${JSON.stringify(seen)})`);

  // ---- Brief 041 (v3.12): Arc Hit at an empty hex or a friend's hex, at 393 × 665 ----
  // North's charged Heavy Melee on E10, enemies on D10 and F10: only the arc centred on E11 hits both.
  const ARC = (friend) => ({ N: LINE, S: LINE, charged: ["N-HM"], place: { ...PLACE, "N-HM": "E10", "S-LM": "D10", "S-HR": "F10", "N-LA": friend ? "E11" : "D7" } });
  const armArc = () => { const G = window.GGShots; G.App.ui.sel = "N-HM"; G.render(); document.querySelector('#actions [data-act="special"]').click(); const b = document.querySelector('#actions [data-act="sp-big"]'); if (b) b.click(); };
  const arcRead = () => { const G = window.GGShots, ui = G.App.ui, sh = document.getElementById("sheet");
    const dashed = [...document.querySelectorAll("#board circle")].filter((c) => c.getAttribute("stroke-dasharray") === "5 3" && /attack/.test(c.getAttribute("stroke") || "")).map((c) => [+c.getAttribute("cx"), +c.getAttribute("cy")]);
    const [ex, ey] = G.pos("E11");
    return { sel: ui.sel, armed: ui.armed, sheet: ui.sheet && ui.sheet.target, v6: !sh.hidden && /v6/.test(sh.className), rows: sh.hidden ? 0 : sh.querySelectorAll(".r6").length,
      names: sh.hidden ? [] : [...sh.querySelectorAll(".r6 .nm6")].map((x) => x.textContent), head: sh.hidden ? "" : (sh.querySelector(".spn6") || {}).textContent || "",
      ringE11: dashed.some(([x, y]) => Math.hypot(x - ex, y - ey) < 1), aim: !!document.querySelector("#board .fxaim path"), pill: ui.pill || null,
      headFits: sh.hidden || !sh.querySelector(".a6") || sh.querySelector(".a6").scrollWidth <= sh.querySelector(".a6").clientWidth + 0.5,
      sheetFits: sh.hidden || sh.getBoundingClientRect().bottom <= window.innerHeight + 0.5, unitbar: (() => { const u = document.getElementById("unitbar"); return !!u && getComputedStyle(u).display !== "none" && u.getBoundingClientRect().height > 0; })() }; };
  for (const friend of [false, true]) {
    const tag = friend ? "friend on E11" : "empty E11";
    await go(ARC(friend), armArc);
    const armed = await page.evaluate(arcRead);
    ok(armed.armed === "special" && armed.ringE11 && !armed.sheet, `041 ${tag}: armed, E11 has the dashed ring, no sheet yet (${JSON.stringify(armed)})`);
    await page.evaluate(() => window.GGShots.onBoardTap("E11")); await page.waitForTimeout(30);
    const r = await page.evaluate(arcRead);
    ok(r.sel === "N-HM" && r.sheet === "@E11" && r.v6 && r.rows === 2 && /E11/.test(r.head) && r.names.every((x) => !/Light Anti/.test(x)) && r.aim && r.sheetFits && r.headFits && !r.unitbar,
      `041 ${tag}: the tap aims (Heavy Melee still selected), the gold sheet shows the two enemies only, named with its centre, the blade drawn, the header fits with the keeper's long name (${JSON.stringify(r)})`);
    ok(!(await page.evaluate(labels)).length, `041 ${tag}: no label wraps with the sheet open`);
    await page.evaluate(() => document.querySelector('#sheet [data-act="special-confirm"], #actions [data-act="special-confirm"]').click());
    const fired = await page.evaluate(() => { const st = window.GGShots.App.st, a = st.actions[st.actions.length - 1]; return a && a.type === "special" ? a : null; });
    ok(fired && fired.centre === "E11" && !fired.target, `041 ${tag}: the confirm fires at the hex (${JSON.stringify(fired)})`);
  }
  await go(ARC(false), armArc); await page.evaluate(() => window.GGShots.onBoardTap("E9")); await page.waitForTimeout(30);
  const nope = await page.evaluate(arcRead);
  ok(nope.pill === "No enemy in that arc" && !nope.sheet && nope.armed === "special", `041: an empty hex with no enemy in its arc gives the reason, nothing fires (${JSON.stringify(nope)})`);
  await go(ARC(false), armArc); await page.evaluate(() => window.GGShots.onBoardTap("E7")); await page.waitForTimeout(30);
  const other = await page.evaluate(arcRead);
  ok(other.sel === "N-HR" && !other.sheet, `041: a friend whose hex isn't a legal centre selects as before (${JSON.stringify(other)})`);

  ok(!errors.length, `no page errors (${errors.join(" | ")})`);
  await browser.close();
  console.log(`${n - fails}/${n} phone checks passed`);
  process.exit(fails ? 1 : 0);
})();
