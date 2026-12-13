// @test job=board quick=yes release=yes night=no browser
// Brief 042 in a headless browser at 393 × 665 and 1440 × 900:
// - the hex size readout: its number is hexPx() at default, in and out, for 5v5, 7v7, 9v9 and 13v13, its line names
//   the view, the pixel ratio, the format and the zoom state, and it follows a pinch-like zoom, the wheel and a resize;
// - the switch (in-match Settings → FIELD → Hex size): Off on a fresh phone, remembered across a reload, never in the
//   match, its record, the set-up or the address;
// - the pill: at the field's bottom left, just above the unit bar; never over the scoreboard, the turn tag, the field buttons, the "more field" chips, the unit bar or an
//   open sheet; a tap copies the line, shows "Copied" for 1 s and touches nothing on the field;
// - Format on New game: each format chosen there plays the same match as choosing it in Game settings did (field,
//   turn limit, Command, Cavalry only back to Open), and Game settings' Reset still returns 7v7.
// node tests/test_hexsize.js [board folder]   (needs Playwright with Chromium)
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const FORMATS = [["blitz5", "5v5"], ["std7", "7v7"], ["s9", "9v9"], ["s13", "13v13"]];

// Runs in the page: a hot-seat match at `format`, Random squads (straight to deployment), both sides deployed, seed fixed.
function startAt(format) {
  const G = window.GGShots, { App, E } = G;
  if (!App.setup) App.setup = G.loadSetup();
  Object.assign(App.setup, { format, squad: "random", seed: "HEXS-IZER-0042", first: "N" });
  App.setup.players.N.type = "human"; App.setup.players.S.type = "human";
  App.rematch = null; App.botPicks = null;
  G.startMatch();
  const st = App.st;
  for (const team of ["N", "S"]) if (st.phase === "deploy") {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  G.resetUi(); App.ui.zoom = null; G.show("play");
  return { phase: st.phase };
}
const read = () => {
  const G = window.GGShots, el = document.getElementById("hexpill");
  return { hidden: el.hidden || getComputedStyle(el).display === "none", text: el.textContent, line: G.hexLine(), px: G.hexPx(), zoom: G.App.ui.zoom };
};
// The pill against everything it must not cover.
const clash = () => {
  const vis = (e) => !!e && !e.hidden && getComputedStyle(e).display !== "none" && getComputedStyle(e).opacity !== "0" && e.getBoundingClientRect().width > 0;
  const p = document.getElementById("hexpill").getBoundingClientRect(), out = [];
  for (const id of ["topbar", "edgetag", "menubtn", "logbtn", "zoombtn", "namesbtn", "edgeTop", "edgeBottom", "unitbar", "actions", "sheet"]) {
    const e = document.getElementById(id); if (!vis(e) || (id === "edgetag" && e.classList.contains("up"))) continue;
    const r = e.getBoundingClientRect();
    if (p.left < r.right && r.left < p.right && p.top < r.bottom && r.top < p.bottom) out.push(id);
  }
  const fw = document.getElementById("fieldwrap").getBoundingClientRect();
  // The Editor, 12 Dec: just above the unit bar (the field's bottom left, over the "more field below" chip's row)
  if (Math.abs(fw.bottom - p.bottom - 46) > 0.5 || Math.abs(p.left - fw.left - 8) > 0.5) out.push(`not at the bottom left (${Math.round(fw.bottom - p.bottom)} px up)`);
  if (p.left < fw.left || p.top < fw.top || p.right > fw.right || p.bottom > fw.bottom) out.push("outside the field");
  return out;
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 393, height: 665 } });
  try { await ctx.grantPermissions(["clipboard-read", "clipboard-write"]); } catch (e) { /* file:// may refuse; Copied is still checked */ }
  const page = await ctx.newPage();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  const url = "file://" + path.join(boardDir, "index.html") + "?shots=1";
  const load = async () => { await page.goto(url); await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]')); await page.waitForTimeout(120); };
  await load(); await page.evaluate(() => localStorage.clear()); await load();
  const settle = () => page.waitForTimeout(60);
  const zoom = async (dir) => { await page.evaluate((d) => window.GGShots.zoomStep(d), dir); await page.waitForTimeout(80); };

  // ---- The switch: Off on a fresh phone ----
  await page.evaluate(startAt, "std7"); await settle();
  ok((await page.evaluate(read)).hidden, "fresh phone: no readout on the field");
  await page.evaluate(() => window.GGShots.show("prefs"));
  const pr = await page.evaluate(() => ({ groups: [...document.querySelectorAll("#view-prefs .grp-t")].map((e) => e.textContent), on: document.querySelector('#view-prefs [data-seg="hexsize"][aria-pressed="true"]').dataset.val,
    labels: [...document.querySelectorAll('#view-prefs [data-seg="hexsize"]')].map((e) => e.textContent), hint: [...document.querySelectorAll("#view-prefs .hint")].pop().textContent,
    lab: [...document.querySelectorAll("#view-prefs .set-l")].map((e) => e.textContent) }));
  ok(pr.groups.join(",") === "ANIMATIONS,HOT SEAT,FIELD", "Settings: FIELD under ANIMATIONS and HOT SEAT " + pr.groups);
  ok(pr.on === "off" && pr.labels.join("|") === "Off|On" && pr.lab.includes("Hex size") && pr.hint === "Shows the hex size on the field as you zoom.", "Hex size: Off and On, Off chosen, the hint " + JSON.stringify(pr));
  await page.evaluate(() => document.querySelector('#view-prefs [data-seg="hexsize"][data-val="on"]').click());
  ok((await page.evaluate(() => document.querySelector('#view-prefs [data-seg="hexsize"][aria-pressed="true"]').dataset.val)) === "on", "On chosen");
  await page.evaluate(() => document.querySelector('#view-prefs .footer [data-to="play"]').click()); await settle();
  let r = await page.evaluate(read);
  ok(!r.hidden && r.text === r.line, "back on the field: the readout shows at once: " + r.text);
  ok(await page.evaluate(() => { const G = window.GGShots, s = JSON.stringify([G.App.match, G.App.setup, G.Store.local("live"), G.Store.local("setup")]); return !/hexSize|hexsize/i.test(s) && !/hex/i.test(location.search); }), "never in the match, its live copy, the set-up or the address");
  ok(await page.evaluate(() => !/hexSize|"Hex \d/.test(JSON.stringify(window.GGShots.recordText(window.GGShots.App.match, null)))), "never in the match record");
  await load();
  await page.evaluate(startAt, "std7"); await settle();
  r = await page.evaluate(read);
  ok(!r.hidden, "remembered across a reload");

  // ---- Its number is hexPx(), at default, in and out, per format and screen ----
  const table = {};
  for (const [w, h] of [[393, 665], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const [id, label] of FORMATS) {
      await page.evaluate(startAt, id); await settle();
      const d = await page.evaluate(read), v = await page.evaluate(() => { const f = document.getElementById("fieldwrap"); return [f.clientWidth, f.clientHeight]; });
      const m = /^Hex (\d+) px · view (\d+) × (\d+) · ×(\S+) · (\S+) · (\S+)$/.exec(d.text);
      ok(!!m, `${w}×${h} ${label}: the line's shape: ${d.text}`);
      if (!m) continue;
      ok(+m[1] === Math.round(d.px) && +m[2] === v[0] && +m[3] === v[1] && m[4] === "1" && m[5] === label && m[6] === "default", `${w}×${h} ${label} default: ${d.text} (hexPx ${d.px.toFixed(2)}, view ${v})`);
      table[`${w}×${h} ${label}`] = { default: +m[1] };
      for (const dir of [1, -1]) {
        await zoom(dir);
        const z = await page.evaluate(read), n1 = /^Hex (\d+) px/.exec(z.text);
        ok(n1 && +n1[1] === Math.round(z.px) && z.text === z.line, `${w}×${h} ${label} ${dir > 0 ? "in" : "out"}: ${z.text} (hexPx ${z.px.toFixed(2)})`);
        // The zoom word: the state the button left (on a phone "in" is the default; on desktop "out" is)
        const word = z.text.split(" · ").pop(), want = z.zoom == null ? "default" : dir > 0 ? "in" : "out";
        ok(word === want, `${w}×${h} ${label} ${dir > 0 ? "in" : "out"}: zoom word ${word}, wanted ${want}`);
        table[`${w}×${h} ${label}`][dir > 0 ? "in" : "out"] = n1 ? +n1[1] : null;
      }
      const c = await page.evaluate(clash);
      ok(!c.length, `${w}×${h} ${label}: the pill clashes with nothing (${c})`);
    }
  }
  console.log("Hex px (default / in / out):");
  for (const k in table) console.log(`  ${k}: ${table[k].default} / ${table[k].in} / ${table[k].out}`);

  // ---- Live: a pinch-like zoom (zoomTo), the wheel, a resize; the pixel ratio ----
  await page.setViewportSize({ width: 393, height: 665 });
  await page.evaluate(startAt, "s9"); await settle();
  await page.evaluate(() => { const G = window.GGShots; G.zoomTo(G.App.ui.zoom == null ? 1.37 : 1.37, [200, 300], 100, 100); });
  r = await page.evaluate(read);
  ok(r.text.endsWith("· custom") && r.text.startsWith(`Hex ${Math.round(r.px)} px`) && Math.round(r.px) === Math.round(60 * 1.37), "mid-pinch: custom, the number follows: " + r.text);
  const before = r.text;
  const box = await page.evaluate(() => { const b = document.getElementById("fieldscroll").getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.move(box[0], box[1]); await page.mouse.wheel(0, -200); await page.waitForTimeout(80);
  r = await page.evaluate(read);
  ok(r.text !== before && r.text === r.line, "the wheel: the line follows: " + r.text);
  await page.setViewportSize({ width: 665, height: 393 }); await page.waitForTimeout(150);
  r = await page.evaluate(read);
  ok(r.text === r.line && / · view 665 × /.test(r.text), "a rotation (resize): the view follows: " + r.text);
  await page.setViewportSize({ width: 393, height: 665 }); await page.waitForTimeout(150);
  const dpr = await browser.newContext({ viewport: { width: 393, height: 665 }, deviceScaleFactor: 2.625 });
  const p2 = await dpr.newPage();
  await p2.goto(url); await p2.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'));
  await p2.evaluate(() => localStorage.setItem("gg.hexSize", "true")); await p2.evaluate(startAt, "std7"); await p2.waitForTimeout(60);
  ok((await p2.evaluate(read)).text.includes(" · ×2.63 · "), "a pixel ratio that isn't whole: two decimals: " + (await p2.evaluate(read)).text);
  await dpr.close();

  // ---- Deployment: shown, and the fit is custom or a named state ----
  await page.evaluate(() => { const G = window.GGShots; G.App.setup = G.App.setup || G.loadSetup(); Object.assign(G.App.setup, { format: "s13", squad: "random", seed: "HEXS-IZER-0042" }); G.App.setup.players.N.type = "human"; G.App.setup.players.S.type = "human"; G.startMatch(); G.show("play"); });
  await page.waitForTimeout(120);
  r = await page.evaluate(read);
  ok(!r.hidden && r.text === r.line && (await page.evaluate(() => window.GGShots.App.st.phase)) === "deploy", "deployment: the readout shows: " + r.text);
  // the cover (hot seat) is down for the first side? it may be up; the pill must still clash with nothing
  ok(!(await page.evaluate(clash)).length, "deployment: the pill clashes with nothing " + (await page.evaluate(clash)));

  // ---- A tap copies the line; Copied for 1 s; nothing on the field changes ----
  await page.evaluate(startAt, "std7"); await settle();
  await page.evaluate(() => { window.GGShots.App.ui.sel = "N-HM"; window.GGShots.render(); });
  const line = (await page.evaluate(read)).text, sel0 = await page.evaluate(() => JSON.stringify([window.GGShots.App.ui.sel, window.GGShots.App.ui.ghost, window.GGShots.App.ui.sheet, window.GGShots.App.st.actions.length]));
  const pb = await page.evaluate(() => { const b = document.getElementById("hexpill").getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.click(pb[0], pb[1]); await page.waitForTimeout(60);
  ok((await page.evaluate(() => document.getElementById("hexpill").textContent)) === "Copied", "tap: Copied");
  let clip = null; try { clip = await page.evaluate(() => navigator.clipboard.readText()); } catch (e) { clip = null; }
  if (clip !== null) ok(clip === line, "the clipboard holds the line: " + clip);
  else console.log("note: the clipboard can't be read here; the copy itself is not checked");
  ok((await page.evaluate(() => JSON.stringify([window.GGShots.App.ui.sel, window.GGShots.App.ui.ghost, window.GGShots.App.ui.sheet, window.GGShots.App.st.actions.length]))) === sel0, "the tap touches nothing on the field");
  await page.waitForTimeout(1050);
  ok((await page.evaluate(() => document.getElementById("hexpill").textContent)) === line, "after 1 s the line is back");

  // ---- Off again: the pill goes ----
  await page.evaluate(() => { window.GGShots.show("prefs"); document.querySelector('#view-prefs [data-seg="hexsize"][data-val="off"]').click(); document.querySelector('#view-prefs .footer [data-to="play"]').click(); });
  await settle();
  ok((await page.evaluate(read)).hidden, "Off: the pill goes");
  ok((await page.evaluate(() => localStorage.getItem("gg.hexSize"))) === "false", "Off kept on this phone");

  // ---- Format on New game plays the same match as Game settings did ----
  // The old way (Game settings, before Brief 042): s.format = val; Cavalry only back to Open when the format can't take it.
  const viaNewGame = (arg) => {
    const G = window.GGShots, s = G.App.setup;
    Object.assign(s, { squad: arg.squad, seed: "HEXS-IZER-0042", first: "N" }); s.players.N.type = "bot"; s.players.S.type = "bot";
    G.App.botPicks = null; G.show("setup");
    if (arg.way === "new") document.querySelector(`#view-setup [data-seg="format"][data-val="${arg.format}"]`).click();
    else { s.format = arg.format; if (s.squad === "cavalry" && !G.Squad.cavalryFormat(G.WT.formatOf(arg.format).size)) s.squad = "open"; }
    const squad = s.squad;
    G.startMatch();
    const st = G.App.st, m = G.App.match;
    return { squad, opts: JSON.stringify(Object.assign({}, m.opts)), size: st.units.length, limit: G.E.turnLimit(st), cmd: JSON.stringify([G.E.commandFor(st, "N", "full"), G.E.commandFor(st, "N", "first")]), cols: G.E.fieldOf(st).NCOL, hint: null };
  };
  for (const [id, label] of FORMATS) for (const squad of ["open", "cavalry"]) {
    await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.App.setup = G.loadSetup(); });
    const a = await page.evaluate(viaNewGame, { way: "new", format: id, squad });
    await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.App.setup = G.loadSetup(); });
    const b = await page.evaluate(viaNewGame, { way: "old", format: id, squad });
    const strip = (o) => o.replace(/"started":"[^"]*",?/g, "");
    ok(a.squad === b.squad && strip(a.opts) === strip(b.opts) && a.limit === b.limit && a.cmd === b.cmd && a.cols === b.cols && a.size === b.size, `${label}, ${squad}: New game sets the same match as Game settings did (squad ${a.squad}, ${a.cols} columns, ${a.limit} turns)`);
    if (squad === "cavalry") ok(a.squad === (id === "s9" || id === "s13" ? "cavalry" : "open"), `${label}: Cavalry only ${a.squad === "cavalry" ? "kept" : "back to Open"}`);
  }
  // The hint names the turn limit at the chosen format
  await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.App.setup = G.loadSetup(); G.show("setup"); document.querySelector('#view-setup [data-seg="format"][data-val="s13"]').click(); });
  const h13 = await page.evaluate(() => ({ hint: document.querySelector("#view-setup .blk .hint").textContent, want: window.GGShots.E.turnLimitFor(window.GGShots.App.rulesets[window.GGShots.D.PRESETS[window.GGShots.D.PRESETS.length - 1].id], 13), cav: document.querySelector('[data-seg="squad"][data-val="cavalry"]').disabled }));
  ok(h13.hint === `${h13.want} turns per player.` && !h13.cav, "13v13: the turn-limit hint and Cavalry only open: " + h13.hint);
  await page.evaluate(() => { document.querySelector('[data-seg="squad"][data-val="cavalry"]').click(); document.querySelector('#view-setup [data-seg="format"][data-val="std7"]').click(); });
  ok((await page.evaluate(() => window.GGShots.App.setup.squad)) === "open", "back to 7v7: Cavalry only back to Open");
  // Reset in Game settings still returns 7v7
  await page.evaluate(() => { document.querySelector('#view-setup [data-seg="format"][data-val="s9"]').click(); document.querySelector('[data-act="go-settings"]').click(); });
  await page.evaluate(() => document.querySelector('[data-act="settings-reset"]').click()); await settle();
  ok((await page.evaluate(() => window.GGShots.App.setup.format)) === "std7", "Reset: 7v7");
  ok((await page.evaluate(() => JSON.parse(localStorage.getItem("gg.setup")).format)) === "std7", "Reset: 7v7 kept on this device");

  ok(!errors.length, "no page errors: " + errors.join(" | "));
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks failed` : `All ${n} checks passed`);
  process.exit(fails ? 1 : 0);
})();
