// @test job=board quick=yes release=yes night=no browser
// The attack overlay on the board (Brief 039, Approved UI v10), in a headless browser at 393 × 665, the board served
// over a local web server so the bot thinks in its worker as on GitHub Pages. Computer vs Computer watch links:
// - the bot's attacks play on the field (a line and a floating number); the dark pill says only the dice;
// - a tap during the beats finishes them at once, and the field then equals the engine's state (every token's HP
//   number and hex, no ghost, nothing left in the overlay);
// - at each speed the bot's next action waits as §11.1 says (Slow: after the beats and the pause; Medium 0.75 s and
//   Fast 0.08 s after the last started), actions sharing a unit never overlap, and Fast really overlaps;
// - Skip sits in End turn's slot during a bot's turn, plays the rest of that turn with no animation, and the game goes
//   on exactly as the lab plays it (same seed, same moves); the next bot turn animates again;
// - reduced motion: still pictures for 1 s, HP numbers already the engine's;
// - the menu has Settings (and no Hot-seat view row); Settings keeps the speed on this phone only (not in the match
//   or its watch link); in a hot-seat match its Hot-seat view sets the match's view as the menu row did.
// node tests/test_fxboard.js   (needs Playwright with Chromium)
const path = require("path"), http = require("http"), fs = require("fs");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const W = require(path.join(boardDir, "watch.js")), FX = require(path.join(boardDir, "fx.js"));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png" };

// In the page: does the field equal the engine's state? Every alive unit drawn on its own hex with its own HP, no
// transform, no ghost, nothing in the overlay.
function fieldIsEngine() {
  const { App, E } = window.GGShots, st = App.st, svg = document.getElementById("board"), bad = [];
  const alive = E.alive(st);
  const gs = [...svg.querySelectorAll("g.unit[data-uid]")];
  if (gs.length !== alive.length) bad.push(`tokens ${gs.length} vs alive ${alive.length}`);
  for (const g of gs) {
    const u = E.unitByUid(st, g.dataset.uid), hp = g.querySelector("text.hp");
    if (!u || u.hp <= 0) bad.push("a removed unit is drawn: " + g.dataset.uid);
    else if (u.hex !== g.dataset.hex) bad.push(`${u.uid} drawn on ${g.dataset.hex}, engine ${u.hex}`);
    if (g.hasAttribute("transform")) bad.push(`${g.dataset.uid} still moved`);
    if (hp && u && hp.textContent !== E.fmt(E.status(st, u).hp)) bad.push(`${u.uid} shows ${hp.textContent}, engine ${E.fmt(E.status(st, u).hp)}`);
  }
  const layer = svg.querySelector("#fxlayer");
  if (!layer || layer.innerHTML !== "") bad.push("overlay not empty");
  return bad;
}

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(boardDir, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(boardDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const body = fs.readFileSync(f); res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Content-Length": body.length, "Cache-Control": "no-store" }); res.end(body);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const spec = { seed: "FX39-ANIM-0001", v: null, rules: "v3.10", format: "std7", n: "brain8", s: "brain8", first: "N" };
  const lab = W.playOut(spec);
  const open = async (speed, reduce, extra) => {
    const page = await browser.newPage({ viewport: { width: 393, height: 665 }, hasTouch: false });
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    if (reduce) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((sp) => { try { if (sp) localStorage.setItem("gg.animSpeed", JSON.stringify(sp)); } catch (e) { /* none */ } }, speed);
    await page.goto(base + "index.html" + W.toQuery(spec) + (extra || "") + "&shots=1");
    await page.waitForFunction(() => window.GGShots && window.GGShots.App.st && window.GGShots.App.st.phase === "play", null, { timeout: 30000 });
    return { page, errors };
  };
  const anim = (page) => page.evaluate(() => window.GGAnim());
  const waitTurn = (page, turn, team) => page.waitForFunction(([t, s]) => { const st = window.GGShots.App.st; return st.phase !== "play" || st.turn > t || (st.turn === t && st.toMove === s); }, [turn, team], { timeout: 180000, polling: 50 });

  // ---- Medium (the default): a bot attack plays; a tap finishes it; the pill; the timing ----
  {
    const { page, errors } = await open(null);
    ok((await anim(page)).speed === "medium", "Medium is the default speed");
    await page.waitForFunction(() => { const l = document.querySelector("#fxlayer"); return l && /class="fxnum"/.test(l.innerHTML); }, null, { timeout: 120000, polling: 20 });
    const mid = await page.evaluate(() => ({ layer: document.querySelector("#fxlayer").innerHTML, toast: document.getElementById("toast").textContent, toastShown: !document.getElementById("toast").hidden, skip: !!document.querySelector('#actions [data-act="skip"]'), end: !!document.querySelector('#actions [data-act="end"]') }));
    ok(/stroke="#(c62828|d9a514)"/.test(mid.layer) && /−/.test(mid.layer), "a bot action plays on the field: its line and a floating number");
    ok(mid.skip && !mid.end, "during the bot's turn Skip takes End turn's slot");
    const lastType = await page.evaluate(() => { const a = window.GGShots.App.match.actions; return a[a.length - 1].type; });
    if (lastType === "attack" || lastType === "pull") ok(/^Dice \d+$/.test(mid.toast), `the dark pill says only the dice ("${mid.toast}")`);
    // The tap: on the field's empty edge (not a hex).
    const box = await page.evaluate(() => { const r = document.getElementById("fieldscroll").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 4 }; });
    await page.mouse.click(box.x, box.y);
    const bad = await page.evaluate(fieldIsEngine);
    const playing = (await anim(page)).playing;
    ok(playing === 0 && bad.length === 0, `a tap finishes the beats at once and the field equals the engine's state (${playing} playing; ${bad.join("; ")})`);
    // Let two more turns play and check the timing rules on everything logged.
    await waitTurn(page, 3, "N");
    const log = (await anim(page)).log;
    let worst = 0, shared = 0, overl = 0, gaps = [];
    for (let j = 1; j < log.length; j++) {
      const a = log[j], p = log[j - 1];
      if (!a.bot || a.skip) continue;
      for (let i = 0; i < j; i++) { const b = log[i]; if (b.uids.some((x) => a.uids.includes(x)) && b.t0 + b.dur > a.t0 + 2) { shared++; } if (b.t0 + b.dur > a.t0 + 2) overl++; }
      if (p.team === a.team && p.turn === a.turn) { gaps.push(a.t0 - p.t0); worst = Math.min(worst, a.t0 - p.t0 - 750); }
    }
    ok(shared === 0, `Medium: no two actions sharing a unit overlapped (${shared})`);
    ok(gaps.length > 5 && worst > -25, `Medium: each bot action started at least 0.75 s after the one before (${gaps.length} gaps, worst ${worst.toFixed(0)} ms short)`);
    ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
    await page.close();
  }
  // ---- Slow and Fast ----
  for (const speed of ["slow", "fast"]) {
    const { page, errors } = await open(speed);
    await waitTurn(page, 2, "N");
    const log = (await anim(page)).log, pause = 700;
    let shared = 0, overlapped = 0, early = 0, pairs = 0;
    for (let j = 1; j < log.length; j++) {
      const a = log[j], p = log[j - 1];
      if (!a.bot) continue;
      for (let i = 0; i < j; i++) { const b = log[i]; const over = b.t0 + b.dur > a.t0 + 2; if (over && b.uids.some((x) => a.uids.includes(x))) shared++; if (over) overlapped++; }
      if (p.team !== a.team || p.turn !== a.turn) continue;
      pairs++;
      const want = speed === "slow" ? p.t0 + p.dur + pause : p.t0 + 80;
      if (a.t0 < want - 25) early++;
    }
    ok(pairs > 5 && early === 0, `${speed}: no bot action started before ${speed === "slow" ? "the last one's beats ended plus the pause" : "0.08 s after the last started"} (${early} of ${pairs})`);
    ok(shared === 0, `${speed}: no two actions sharing a unit overlapped (${shared})`);
    if (speed === "slow") ok(overlapped === 0, `slow: one at a time (${overlapped} overlaps)`);
    else ok(overlapped > 0, `fast: a run of actions overlaps (${overlapped} overlaps)`);
    ok(errors.length === 0, `${speed}: no page errors (${errors.join("; ")})`);
    await page.close();
  }
  // ---- Skip: the rest of the turn with no animation; the same game as the lab plays ----
  {
    const { page, errors } = await open("slow");
    await page.waitForFunction(() => window.GGShots.App.match.actions.filter((a) => a.type !== "deploy").length >= 1, null, { timeout: 60000, polling: 20 });
    const t0 = await page.evaluate(() => ({ turn: window.GGShots.App.st.turn, team: window.GGShots.App.st.toMove }));
    await page.evaluate(() => document.querySelector('#actions [data-act="skip"]').click());
    await page.waitForTimeout(30);
    ok((await page.evaluate(fieldIsEngine)).length === 0, "Skip ends the animation now: the field is the engine's state");
    await waitTurn(page, t0.turn + (t0.team === "S" ? 1 : 0), t0.team === "N" ? "S" : "N");
    const log = (await anim(page)).log, inTurn = log.filter((e) => e.turn === t0.turn && e.team === t0.team && e.skip);
    ok(inTurn.length > 0 && inTurn.every((e) => e.dur === 0), `the rest of the skipped turn played with no animation (${inTurn.length} actions)`);
    const span = inTurn.length > 1 ? inTurn[inTurn.length - 1].t0 - inTurn[0].t0 : 0;
    ok(span < 700 * (inTurn.length - 1) + 1, `and with no pauses (${inTurn.length} actions in ${span.toFixed(0)} ms)`);
    await page.waitForFunction(() => window.GGAnim().playing > 0 || window.GGShots.App.st.phase !== "play", null, { timeout: 60000, polling: 20 });
    ok((await anim(page)).playing > 0, "the next bot turn animates again");
    await waitTurn(page, 3, "N");
    const got = await page.evaluate(() => window.GGShots.App.match.actions);
    const want = lab.st.actions.slice(0, got.length);
    ok(got.length > 20 && W.actionsHash(got) === W.actionsHash(want), `Skip leaves the same game as watching it out: the lab's moves, same seed (${got.length} actions)`);
    ok(errors.length === 0, `skip: no page errors (${errors.join("; ")})`);
    await page.close();
  }
  // ---- Brief 012-2: a watch link's t= starts showing at that turn (earlier turns play as Skip plays them) ----
  {
    const { page, errors } = await open("slow", false, "&t=3");
    await page.waitForFunction(() => window.GGAnim().log.some((e) => e.turn === 3 && e.bot && e.type !== "end") || window.GGShots.App.st.phase !== "play", null, { timeout: 180000, polling: 20 });
    const log = (await anim(page)).log, early = log.filter((e) => e.bot && e.turn < 3), at3 = log.filter((e) => e.bot && e.turn === 3);
    ok(early.length > 10 && early.every((e) => e.skip && e.dur === 0), `t=3: turns 1 and 2 played with no animation (${early.length} actions)`);
    ok(at3.length > 0 && at3.every((e) => !e.skip), `t=3: turn 3 plays as usual (${at3.length} actions, none skipped)`);
    const got = await page.evaluate(() => window.GGShots.App.match.actions);
    ok(W.actionsHash(got) === W.actionsHash(lab.st.actions.slice(0, got.length)), `t=3: the same game as the lab's (${got.length} actions)`);
    ok(errors.length === 0, `t=3: no page errors (${errors.join("; ")})`);
    await page.close();
  }
  // ---- Reduced motion ----
  {
    const { page, errors } = await open("medium", true);
    await page.waitForFunction(() => window.GGAnim().playing > 0, null, { timeout: 120000, polling: 10 });
    const s = await page.evaluate(() => { const { App, E } = window.GGShots, st = App.st; return [...document.querySelectorAll("#board g.unit text.hp")].every((t) => { const u = E.unitByUid(st, t.closest("g").dataset.uid); return t.textContent === E.fmt(E.status(st, u).hp); }); });
    ok(s, "reduced motion: HP numbers are already the engine's");
    const lastStart = (await anim(page)).last;
    await page.waitForFunction((t) => window.GGAnim().now > t + 1080, lastStart.t0, { polling: 20 });
    const a = await anim(page);
    ok(a.last.t0 !== lastStart.t0 || a.playing === 0, "reduced motion: each picture goes after 1 s");
    ok(a.log.filter((e) => e.dur > 0).every((e) => Math.abs(e.dur - 1000) < 1e-6), "reduced motion: every picture lasts 1 s at any speed");
    ok(errors.length === 0, `reduced: no page errors (${errors.join("; ")})`);
    await page.close();
  }
  // ---- The menu and the Settings screen ----
  {
    const { page, errors } = await open("medium");
    await page.evaluate(() => document.getElementById("menubtn").click());
    const menu = await page.evaluate(() => ({ items: [...document.querySelectorAll("#menu [role=menuitem] span")].map((x) => x.textContent), view: !!document.querySelector("#menu .mview") }));
    ok(menu.items.indexOf("Settings") === menu.items.indexOf("Rules and unit data") + 1 && !menu.view, `the menu: Settings below Rules and unit data, no Hot-seat view row (${menu.items.join(", ")})`);
    await page.evaluate(() => document.querySelector('#menu [data-act="menu-settings"]').click());
    const pv = await page.evaluate(() => ({ shown: !document.getElementById("view-prefs").hidden, text: document.getElementById("view-prefs").textContent, segs: [...document.querySelectorAll('#view-prefs [data-seg="animspeed"]')].map((b) => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : "")) }));
    ok(pv.shown && /How the game looks on this phone\. Nothing here changes the rules\./.test(pv.text) && pv.segs.join(",") === "Slow,Medium*,Fast", `Settings: the note and Slow / Medium / Fast (${pv.segs.join(",")})`);
    ok(/Quicker attacks with a little overlap\. During the bot’s turn, Skip jumps to the end of its turn; a tap jumps to the end of the attack playing\./.test(pv.text) && !/HOT SEAT/.test(pv.text), "Medium's hint; no Hot-seat block against the bot");
    await page.evaluate(() => document.querySelector('#view-prefs [data-seg="animspeed"][data-val="fast"]').click());
    const kept = await page.evaluate(() => ({ ls: localStorage.getItem("gg.animSpeed"), match: JSON.stringify(window.GGShots.App.match), hint: document.getElementById("view-prefs").textContent }));
    ok(kept.ls === '"fast"' && /Fastest, attacks almost at once\./.test(kept.hint), "Fast is kept on this phone, with its own hint");
    ok(!/animSpeed|"fast"/.test(kept.match), "the speed is not part of the match (its record and watch link)");
    await page.evaluate(() => document.querySelector('#view-prefs [data-act="go"][data-to="play"].primary').click());
    ok(await page.evaluate(() => !document.getElementById("view-play").hidden), "Done returns to the match");
    // Hot seat: the view moved here, same values, same effect, saved with the match.
    await page.evaluate(() => {
      const G = window.GGShots, { App, D } = G, rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
      const L = ["HM", "LM", "HR", "LR", "HA", "LA", "HM"].map((c, i) => ({ id: i === 6 ? "HM2" : c, card: c, fk: false }));
      App.match = { id: "hs", started: new Date().toISOString(), rs, view: "handoff", opts: { first: "N", players: { N: { type: "human" }, S: { type: "human" } }, names: { N: "North", S: "South" }, lineups: { N: L, S: L }, seed: "hs", format: "std7" }, brains: {}, actions: [], draws: 0 };
      G.rebuild(); const st = App.st;
      for (const t of ["N", "S"]) { const z = G.E.deployZone(st, t).filter((h) => h !== G.E.fieldOf(st).FLAG[t]), p = {}; st.units.filter((u) => u.team === t).forEach((u, i) => (p[u.uid] = z[i])); G.E.act(st, { type: "deploy", team: t, placements: p }); }
      App.match.actions = JSON.parse(JSON.stringify(st.actions)); G.rebuild(); G.resetUi(); G.show("prefs");
    });
    const hs = await page.evaluate(() => document.getElementById("view-prefs").textContent);
    ok(/HOT SEAT/.test(hs) && /Hot-seat view/.test(hs), "in a hot-seat match Settings shows the Hot-seat view");
    await page.evaluate(() => document.querySelector('#view-prefs [data-seg="hsview"][data-val="flip"]').click());
    await page.evaluate(() => document.querySelector('#view-prefs [data-act="go"][data-to="play"].primary').click());
    await page.waitForTimeout(500);
    const v = await page.evaluate(() => ({ view: window.GGShots.App.match.view, flip: !!window.GGShots.App.ui.flip, toMove: window.GGShots.App.st.toMove, live: (JSON.parse(localStorage.getItem("gg.live")) || {}).view }));
    ok(v.view === "flip" && v.live === "flip", `Hot-seat view set from Settings is the match's view, saved with it (${v.view}, saved ${v.live})`);
    ok(v.flip === (v.toMove === "N"), "and it takes effect as the menu row did (Flip turns the field on North's turn)");
    ok(await page.evaluate(() => !document.querySelector('#actions [data-act="skip"]')), "no Skip in a hot-seat game");
    ok(errors.length === 0, `settings: no page errors (${errors.join("; ")})`);
    await page.close();
  }
  await browser.close(); server.close();
  console.log(`${n - fails}/${n} board overlay checks passed`);
  if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
  console.log("ALL OK");
})().catch((e) => { console.error(e); process.exit(1); });
