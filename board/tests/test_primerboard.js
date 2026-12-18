// @test job=board quick=yes release=yes night=no browser
// The primer on the board (Brief 046, Approved UI v12; Brief 053, v14), in a headless browser at 393 × 665 and 1440 × 900:
// - Home → Learn to play → Chapter 1 → every lesson played to done by tapping, as a player would (the moves come from
//   the lesson's own solution, found by primer.js's search), and the Attack lesson missed once via End turn → Try again;
// - progress survives a reload, and Replay from a finished row works;
// - untaught actions are dimmed and do nothing when tapped;
// - no match record, Matches entry or live match is written, and a match in progress survives a lesson untouched;
// - Learn to play sits under New game (under Continue match and New game when a match is in progress);
// - Brief 053: lessons 4 to 10 played to done by taps (brace, warm-up, fire, pull and End turn included), the opponent's
//   scripted turn played on screen (the card stays up, no "scheming" line, no turn line), lesson 8 across both turns,
//   lessons 5, 6, 7 and 10 missed once each and retried, and every lesson's title line on one line at 360 px;
// - Brief 054: lesson 11 placed by tapping on the deployment screen (Fill rest dimmed and inert, Take back and Ready
//   live), lesson 12 with real dice (the bar has no box; the done line says the damage rolled) and missed once (End turn
//   without attacking), lesson 13 missed once (End turn at once: a draw) and won at the turn limit; then Your first
//   match: the next row once chapter 1 is done, Start, Back, Start, Start match opens deployment with a Heavy-only squad,
//   a real match in every way (live, then in Matches), the computer moving first so your first turn has full Command
//   (the Editor, 18 Dec), and ending it (resign) marks the row done, with Replay.
// node tests/test_primerboard.js   (needs Playwright with Chromium, as sims/lab/board_check.js does)
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } else if (process.env.PRIMER_VERBOSE) console.log("ok:", m); };

(async () => {
  const browser = await chromium.launch();
  for (const [w, h] of [[393, 665], [1440, 900]]) {
    const tag = `${w}×${h}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    const url = "file://" + path.join(boardDir, "index.html");
    await page.goto(url);
    await page.waitForFunction(() => window.GGApp && window.GGApp.App && document.querySelector('[data-act="new"]'));
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-act="go-learn"]'));
    const storeKeys = () => page.evaluate(() => Object.keys(localStorage).filter((k) => /^gg\.(live|matches|record\.)/.test(k)).map((k) => k + "=" + localStorage.getItem(k)));
    const homeOrder = () => page.evaluate(() => [...document.querySelectorAll("#view-home .menuitem")].map((b) => b.dataset.act));

    // Home: Learn to play directly under New game, never first.
    let order = await homeOrder();
    ok(order[0] === "new" && order[1] === "go-learn", `${tag}: Home order New game, Learn to play (${order.join(", ")})`);
    ok(/Chapter 1 · 0 of \d+ lessons done/.test(await page.textContent('[data-act="go-learn"]')), `${tag}: Home card shows chapter progress`);

    await page.click('[data-act="go-learn"]');
    ok(await page.isVisible("#view-learn"), `${tag}: Learn to play opens`);
    await page.click('[data-act="lp-chapter"]');
    ok(await page.isVisible("#view-chapter"), `${tag}: Chapter 1 opens`);
    const rows = await page.$$eval("#view-chapter .cr:not(.finale)", (rs) => rs.map((r) => ({ cls: r.className, h: Math.round(r.getBoundingClientRect().height) })));
    ok(rows.length >= 3 && rows[0].cls.includes("next") && rows.slice(1).every((r) => r.cls.includes("locked")), `${tag}: fresh chapter: lesson 1 next, the rest locked (${rows.map((r) => r.cls).join(" | ")})`);
    ok(new Set(rows.map((r) => r.h)).size === 1, `${tag}: every row the same height (${rows.map((r) => r.h).join(",")})`);
    // A locked row does nothing.
    await page.click("#view-chapter .cr.locked");
    ok(await page.isVisible("#view-chapter"), `${tag}: a locked lesson doesn't open`);

    const ids = await page.evaluate(() => window.GGPrimer.lessonsOf(window.GGPrimer.chapters()[0].id).map((l) => l.id));
    /** Play the lesson open on screen by tapping, along its own solution. */
    const hexOf = (uid) => page.evaluate((u) => window.GGApp.E.unitByUid(window.GGApp.App.st, u).hex, uid);
    const tapHex = async (hx) => { await page.evaluate((x) => { const g = document.querySelector(`#board .cell[data-hex="${x}"]`); g.scrollIntoView({ block: "center" }); }, hx); await page.click(`#board .cell[data-hex="${hx}"]`, { force: true }); await page.waitForTimeout(60); };
    /** End turn as a player does (End turn, then Confirm); then, if the opponent plays, wait for its turn to finish. */
    const endTurn = async () => {
      await page.click('#actions [data-act="end"]'); await page.click('#actions [data-act="end"]'); await page.waitForTimeout(80);
      await page.waitForFunction(() => { const L = window.GGApp.App.lesson; return !L || L.state !== "opponent"; }, null, { timeout: 20000 });
      await page.waitForTimeout(120);
    };
    /** Play actions on screen by tapping, as a player would. */
    const tapActions = async (path2) => {
      for (const a of path2) {
        if (a.type === "end") { await endTurn(); continue; }
        const sel = await page.evaluate(() => window.GGApp.App.ui.sel);
        if (sel !== a.uid) await tapHex(await hexOf(a.uid));
        if (a.type === "move") { await tapHex(a.to); if (await page.evaluate(() => !!window.GGApp.App.ui.ghost)) await tapHex(a.to); }
        else if (a.type === "attack") { await page.click('#actions [data-act="arm-attack"]'); await page.waitForTimeout(60); if (!(await page.$('#actions [data-act="attack-confirm"]'))) await tapHex(await hexOf(a.target)); await page.click('#actions [data-act="attack-confirm"]'); }
        else if (a.type === "brace") await page.click('#actions [data-act="brace"]');
        else if (a.type === "warmup") await page.click('#actions [data-act="special"]');
        else if (a.type === "special") {
          await page.click('#actions [data-act="special"]'); await page.waitForTimeout(60);
          if (!(await page.$('[data-act="special-confirm"]'))) { await page.click('#actions [data-act="sp-big"]'); await page.waitForTimeout(60); await tapHex(await hexOf(a.target)); }
          await page.click('[data-act="special-confirm"]');
        } else if (a.type === "pull") {
          await tapHex(await page.evaluate(() => { const G = window.GGApp, L = G.App.lesson; return G.E.fieldOf(G.App.st).FLAG[L.built.side === "N" ? "S" : "N"]; }));
          await page.click('[data-act="pull-confirm"]');
        }
        await page.waitForTimeout(80);
      }
    };
    const playSolution = async () => {
      const path2 = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson; const b = P.build(P.lessonById(L.id), G.App.st.rs, { steady: true }); return P.search(b).path; });
      await tapActions(path2);
    };
    /** A way to miss the lesson open on screen, for the lessons the brief names (§ Checks): what the player does, and
        the missed sheet's title it must bring. */
    const MISS = {
      "ch1.command": { how: "End turn at once", title: "Out of Command", acts: () => [{ type: "end" }] },
      "ch1.brace": { how: "attack instead of bracing", title: "Removed", acts: (r, m) => [{ type: "move", uid: r.you, to: m.hold[0] }, { type: "attack", uid: r.you, target: r.foe }, { type: "end" }] },
      "ch1.block": { how: "End turn without moving", title: "It got through", acts: () => [{ type: "end" }] },
      "ch1.hold": { how: "End turn at once", title: "Flag down", acts: () => [{ type: "end" }] },
      "ch1.dice": { how: "End turn without attacking", title: "No attack", acts: () => [{ type: "end" }] },
      "ch1.ends": { how: "End turn at once (a draw)", title: "A draw", acts: () => [{ type: "end" }] }
    };
    /** Brief 054: lesson 11, placed by tapping on the real deployment screen, then Ready. */
    const playDeploy = async (id) => {
      const btn = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#actions button[data-act]")].map((b) => [b.dataset.act, { dim: b.classList.contains("lsn-dim"), disabled: b.disabled }])));
      ok(btn["deploy-fill"] && btn["deploy-fill"].dim && btn["deploy-fill"].disabled, `${tag}: ${id}: Fill rest is dimmed and disabled`);
      ok(btn["deploy-takeback"] && !btn["deploy-takeback"].dim && btn["deploy-done"] && !btn["deploy-done"].dim, `${tag}: ${id}: Take back and Ready are never dimmed`);
      const tray = await page.evaluate(() => { const G = window.GGApp, st = G.App.st, L = G.App.lesson; return { phase: st.phase, mine: st.units.filter((u) => u.team === L.built.side).map((u) => u.card), bench: document.querySelectorAll('[data-act="deploy-pick"]').length }; });
      ok(tray.phase === "deploy" && tray.bench === tray.mine.length && tray.mine.every((c) => /^H/.test(c)), `${tag}: ${id}: the deployment screen, the Heavy-only squad in the tray (${tray.mine.join(" ")})`);
      await page.click('#actions [data-act="deploy-fill"]', { force: true }).catch(() => {});
      ok(await page.evaluate(() => Object.keys(window.GGApp.App.ui.placements).length === 0), `${tag}: ${id}: tapping Fill rest does nothing`);
      const p = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson; return P.deployPlacements(L.built, G.App.st); });
      for (const uid of Object.keys(p)) { await page.click(`[data-act="deploy-pick"][data-uid="${uid}"]`); await page.waitForTimeout(40); await tapHex(p[uid]); }
      ok(await page.evaluate(() => { const b = document.querySelector('#actions [data-act="deploy-done"]'); return !!b && !b.disabled; }), `${tag}: ${id}: every unit placed: Ready is live`);
      await page.click('#actions [data-act="deploy-done"]'); await page.waitForTimeout(250);
      ok(await page.evaluate(() => { const st = window.GGApp.App.st; return st.deployed.N && st.deployed.S; }), `${tag}: ${id}: the opponent deployed as the computer does`);
    };
    /** Brief 054: lesson 12's attack bar has no box (real dice). Steps beside the opponent, opens the bar, then undoes. */
    const checkRealBar = async (id) => {
      const s0 = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson, st = G.App.st, r = L.built.roles, Gf = G.E.fieldOf(st);
        const to = Gf.NBRS[G.E.unitByUid(st, r.foe).hex].find((h) => G.E.options(st, r.you).moves[h]); return { from: G.E.unitByUid(st, r.you).hex, to, steady: !!st.steadyDice }; });
      ok(!s0.steady, `${tag}: ${id}: real dice (no steady dice in the match)`);
      await tapHex(s0.from); await tapHex(s0.to); if (await page.evaluate(() => !!window.GGApp.App.ui.ghost)) await tapHex(s0.to);
      await page.click('#actions [data-act="arm-attack"]'); await page.waitForTimeout(120);
      ok(await page.evaluate(() => document.querySelectorAll(".ob").length > 0 && document.querySelectorAll(".ob .ob-steady").length === 0), `${tag}: ${id}: the attack bar shows with no box`);
      await page.click('#actions [data-act="sheet-close"]').catch(() => {});
      await page.evaluate(() => { const A = window.GGApp.App; A.ui.sel = null; A.ui.sheet = null; A.ui.armed = null; window.GGApp.render(); });
      await page.click('#actions [data-act="undo"]'); await page.waitForTimeout(100);
      ok(await page.evaluate(() => window.GGApp.App.st.actions.length === 0), `${tag}: ${id}: undone`);
    };
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      ok(await page.isVisible(`#view-chapter .cr.next[data-id="${id}"]`), `${tag}: ${id} is the next lesson`);
      await page.click(`#view-chapter .cr.next[data-id="${id}"] .cr-go`);
      await page.waitForTimeout(200);
      ok(await page.isVisible("#lsncard"), `${tag}: ${id}: the lesson card shows`);
      const cardText = await page.textContent("#lsncard");
      ok(new RegExp(`Lesson ${i + 1} of ${ids.length}`).test(cardText) && !/[{}]/.test(cardText), `${tag}: ${id}: card "${cardText.replace(/\s+/g, " ").trim().slice(0, 60)}…"`);
      const desk = w >= 900;
      ok(desk ? await page.evaluate(() => document.getElementById("lsncard").parentNode.id === "logside") : await page.evaluate(() => document.getElementById("lsncard").parentNode.id === "fieldwrap"), `${tag}: ${id}: the card is ${desk ? "in the left panel" : "at the top of the field"}`);
      // Nothing is written on the field: no "Dummy" over units, no "Go here" on the goal hex (the Editor, 14 Dec).
      ok(await page.evaluate(() => { const l = document.querySelector("#lsnlayer"); return !l || !l.querySelector("text"); }), `${tag}: ${id}: no labels on the field`);
      ok(!/\bDummy\b|Heavy Melee/.test(await page.textContent("#lsncard")), `${tag}: ${id}: the card names no dummy and no class`);
      const kind = await page.evaluate(() => { const l = window.GGPrimer.lessonById(window.GGApp.App.lesson.id); return { deploy: l.start === "deploy", real: l.dice === "real", turn0: window.GGApp.App.st.turn }; });
      if (kind.deploy) await playDeploy(id);
      else {
      // Untaught actions: dimmed and inert.
      const dim = await page.evaluate(() => {
        const L = window.GGApp.App.lesson, t = window.GGPrimer.lessonById(L.id).teaches;
        return { teaches: t, buttons: [...document.querySelectorAll("#actions button[data-act]")].map((b) => ({ act: b.dataset.act, dim: b.classList.contains("lsn-dim"), disabled: b.disabled })) };
      });
      const untaught = ["brace", "special"].find((x) => !dim.teaches.includes(x));
      const brace = dim.buttons.find((b) => b.act === untaught), end = dim.buttons.find((b) => b.act === "end"), undo = dim.buttons.find((b) => b.act === "undo");
      ok(brace && brace.dim && brace.disabled, `${tag}: ${id}: ${untaught} (untaught) is dimmed and disabled`);
      ok(end && !end.dim, `${tag}: ${id}: End turn is never dimmed`);
      ok(undo && !undo.dim, `${tag}: ${id}: Undo is never dimmed (F046-3)`);
      if (!dim.teaches.includes("attack")) { const att = dim.buttons.find((b) => b.act === "arm-attack"); ok(att && att.dim, `${tag}: ${id}: Attack (untaught) is dimmed`); }
      const before = await page.evaluate(() => window.GGApp.App.st.actions.length);
      await page.click(`#actions [data-act="${untaught}"]`, { force: true }).catch(() => {});
      ok(await page.evaluate((b) => window.GGApp.App.st.actions.length === b, before), `${tag}: ${id}: tapping a dimmed action does nothing`);
      // The Attack lesson: missed once through End turn, then Try again.
      if (dim.teaches.includes("attack") && i === 1) {
        await page.click('#actions [data-act="end"]'); await page.click('#actions [data-act="end"]');
        await page.waitForTimeout(100);
        ok(await page.isVisible("#lsnsheet") && /not quite/i.test(await page.textContent("#lsnsheet")), `${tag}: ${id}: End turn without the goal: the missed sheet`);
        ok(!(await page.$('#lsnsheet [data-act="lsn-hint"]')) && (await page.$$("#lsnsheet .ls-b .btn")).length === 2, `${tag}: ${id}: missed sheet: All lessons and Try again, no hint`);
        await page.click('#lsnsheet [data-act="lsn-retry"]'); await page.waitForTimeout(150);
        ok(!(await page.isVisible("#lsnsheet")) && (await page.evaluate(() => window.GGApp.App.st.actions.length === 0 && window.GGApp.App.lesson.state === "play")), `${tag}: ${id}: Try again rebuilds the lesson from scratch`);
      }
      // Steady dice: the attack bar boxes the normal result.
      if (dim.teaches.includes("attack")) {
        const p0 = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson; return P.search(P.build(P.lessonById(L.id), G.App.st.rs)).path[0]; });
        if (p0 && p0.type === "attack") {
          await page.evaluate((u) => { window.GGShots = window.GGShots || null; }, null);
          await page.click(`#board .cell[data-hex="${await page.evaluate((u) => window.GGApp.E.unitByUid(window.GGApp.App.st, u).hex, p0.uid)}"]`, { force: true });
          await page.click('#actions [data-act="arm-attack"]'); await page.waitForTimeout(100);
          ok(await page.evaluate(() => document.querySelectorAll(".ob .ob-steady").length === 1), `${tag}: ${id}: steady dice: the bar boxes the normal result`);
          await page.click('#actions [data-act="sheet-close"]').catch(() => {});
          await page.evaluate(() => { const A = window.GGApp.App; A.ui.sel = null; A.ui.sheet = null; A.ui.armed = null; window.GGApp.render(); });
        }
      }
      // Undo works in a lesson as in a match (F046-3): take a step, undo it, then the lesson plays on.
      if (i === 0) {
        const step = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson; const st = G.App.st;
          // a step that doesn't reach the goal (the solution's own move would end the lesson at once)
          const a = P.moves(L.built, st).find((m) => { if (m.type !== "move") return false; const c = G.E.cloneLite(st); G.E.apply(c, m); return !P.goalMet(L.built, c); });
          return { uid: a.uid, to: a.to, from: G.E.unitByUid(st, a.uid).hex }; });
        const tap = async (hx) => { await page.evaluate((x) => document.querySelector(`#board .cell[data-hex="${x}"]`).scrollIntoView({ block: "center" }), hx); await page.click(`#board .cell[data-hex="${hx}"]`, { force: true }); await page.waitForTimeout(60); };
        await tap(step.from); await tap(step.to); if (await page.evaluate(() => !!window.GGApp.App.ui.ghost)) await tap(step.to);
        const moved = await page.evaluate((u) => window.GGApp.E.unitByUid(window.GGApp.App.st, u).hex, step.uid);
        ok(moved === step.to, `${tag}: ${id}: a step taken (${step.from} → ${moved})`);
        ok(await page.evaluate(() => { const b = document.querySelector('#actions [data-act="undo"]'); return !!b && !b.disabled && !b.classList.contains("lsn-dim"); }), `${tag}: ${id}: Undo is live after a step`);
        await page.click('#actions [data-act="undo"]'); await page.waitForTimeout(100);
        ok(await page.evaluate((s) => window.GGApp.App.st.actions.length === 0 && window.GGApp.E.unitByUid(window.GGApp.App.st, s.uid).hex === s.from && window.GGApp.App.lesson.state === "play", step), `${tag}: ${id}: Undo puts the unit back and the lesson goes on`);
      }
      // A lesson the first attack decides: attack alone first, and the missed sheet says what was left; then Try again.
      const decides = await page.evaluate(() => window.GGPrimer.lessonById(window.GGApp.App.lesson.id).goal.decide === "firstAttack");
      if (decides) {
        const lone = await page.evaluate(() => { const G = window.GGApp, L = G.App.lesson, r = L.built.roles; return { from: G.E.unitByUid(G.App.st, r.you).hex, target: G.E.unitByUid(G.App.st, r.dummy).hex }; });
        await page.click(`#board .cell[data-hex="${lone.from}"]`, { force: true }); await page.waitForTimeout(60);
        await page.click('#actions [data-act="arm-attack"]'); await page.waitForTimeout(60);
        if (!(await page.$('#actions [data-act="attack-confirm"]'))) { await page.click(`#board .cell[data-hex="${lone.target}"]`, { force: true }); await page.waitForTimeout(60); }
        await page.click('#actions [data-act="attack-confirm"]'); await page.waitForTimeout(200);
        const txt = await page.textContent("#lsnsheet").catch(() => "");
        ok(await page.isVisible("#lsnsheet") && /One short/.test(txt) && /left it on 1 HP/.test(txt), `${tag}: ${id}: a lone first attack: missed at once, "${txt.replace(/\s+/g, " ").trim().slice(0, 90)}"`);
        await page.click('#lsnsheet [data-act="lsn-retry"]'); await page.waitForTimeout(150);
        ok(await page.evaluate(() => window.GGApp.App.st.actions.length === 0 && window.GGApp.App.lesson.state === "play"), `${tag}: ${id}: Try again starts over`);
      }
      // Brief 053: missed once, then Try again (lessons 5, 6, 7 and 10).
      if (MISS[id]) {
        const acts = await page.evaluate(() => { const L = window.GGApp.App.lesson; return { r: L.built.roles, m: L.built.marks }; });
        const opp = await page.evaluate(() => window.GGPrimer.opponentActs(window.GGPrimer.lessonById(window.GGApp.App.lesson.id)));
        const seq = MISS[id].acts(acts.r, acts.m);
        if (opp) {   // watch the opponent's turn on screen: the card stays up, no "scheming", no turn line
          await tapActions(seq.slice(0, -1));
          await page.click('#actions [data-act="end"]'); await page.click('#actions [data-act="end"]'); await page.waitForTimeout(60);
          const mid = await page.evaluate(() => ({ state: window.GGApp.App.lesson.state, card: !document.getElementById("lsncard").hidden, bar: document.getElementById("unitbar").textContent, line: document.getElementById("turnline").hidden }));
          ok(mid.state === "opponent" && mid.card && !/scheming/i.test(mid.bar) && mid.line, `${tag}: ${id}: the opponent's turn: the card stays up, no "scheming", no turn line (${mid.state}; "${mid.bar.trim().slice(0, 40)}")`);
          await page.waitForFunction(() => window.GGApp.App.lesson.state !== "opponent", null, { timeout: 20000 }); await page.waitForTimeout(150);
        } else await tapActions(seq);
        const txt = (await page.textContent("#lsnsheet").catch(() => "")).replace(/\s+/g, " ").trim();
        ok(await page.isVisible("#lsnsheet") && txt.includes(MISS[id].title) && /not quite/i.test(txt), `${tag}: ${id}: ${MISS[id].how}: missed, "${txt.slice(0, 110)}"`);
        await page.click('#lsnsheet [data-act="lsn-retry"]'); await page.waitForTimeout(150);
        ok(await page.evaluate((t0) => window.GGApp.App.st.actions.length === 0 && window.GGApp.App.lesson.state === "play" && window.GGApp.App.st.turn === t0, kind.turn0), `${tag}: ${id}: Try again starts over`);
      }
      if (kind.real) await checkRealBar(id);
      const turns = await page.evaluate(() => window.GGPrimer.turnsOf(window.GGPrimer.lessonById(window.GGApp.App.lesson.id)));
      await playSolution();
      await page.waitForTimeout(150);
      if (kind.real) {
        const d = await page.evaluate(() => { const st = window.GGApp.App.st, ev = st.events.find((e) => e.action === "attack"); return { dmg: window.GGApp.E.fmt(ev.targets[0].dmg), steady: !!st.steadyDice }; });
        ok(new RegExp(`gave ${d.dmg.replace(".", "\\.")} damage`).test(await page.textContent("#lsnsheet")), `${tag}: ${id}: the done line says the damage rolled (${d.dmg})`);
      }
      if (id === "ch1.ends") ok(await page.evaluate(() => { const st = window.GGApp.App.st; return st.phase === "over" && st.result.winner === window.GGApp.App.lesson.built.side && /turn limit/.test(st.result.how); }), `${tag}: ${id}: won at the turn limit`);
      if (turns > 1) ok(await page.evaluate(() => window.GGApp.App.st.turn === 2 && window.GGApp.App.st.actions.some((a) => a.type === "end")), `${tag}: ${id}: played across both turns`);
      }
      ok(await page.isVisible("#lsnsheet") && /Lesson complete/i.test(await page.textContent("#lsnsheet")), `${tag}: ${id}: the goal met: the lesson-done sheet ("Lesson complete")`);
      const last = i === ids.length - 1;
      const nextBtn = await page.$('#lsnsheet [data-act="lsn-next"]');
      ok(last ? !nextBtn : !!nextBtn, `${tag}: ${id}: ${last ? "after the last lesson, no Next (All lessons instead)" : "Next: the next lesson"}`);
      ok(!!(await page.$('#lsnsheet [data-act="lsn-retry"]')), `${tag}: ${id}: Replay on the done sheet`);
      await page.click('#lsnsheet [data-act="lsn-all"]'); await page.waitForTimeout(150);
      ok(await page.isVisible("#view-chapter"), `${tag}: ${id}: All lessons goes back to the chapter`);
      ok(await page.isVisible(`#view-chapter .cr.done[data-id="${id}"] .cr-rp`), `${tag}: ${id}: its row is done, with Replay`);
    }
    ok((await storeKeys()).length === 0, `${tag}: lessons wrote no match record, Matches entry or live match (${(await storeKeys()).join("; ")})`);
    ok(await page.evaluate(() => (window.GGApp.App.matches || []).length === 0), `${tag}: the Matches list is empty`);

    // Progress survives a reload; Replay works and keeps the lesson finished.
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-act="go-learn"]'));
    ok(new RegExp(`Chapter 1 · ${ids.length} of ${ids.length} lessons done`).test(await page.textContent('[data-act="go-learn"]')), `${tag}: progress survives a reload`);
    await page.click('[data-act="go-learn"]'); await page.click('[data-act="lp-chapter"]');
    ok((await page.$$("#view-chapter .cr.done:not(.first)")).length === ids.length, `${tag}: after reload every built lesson is done`);
    await page.click(`#view-chapter .cr.done[data-id="${ids[0]}"] .cr-rp`); await page.waitForTimeout(150);
    ok(await page.isVisible("#lsncard") && (await page.evaluate(() => window.GGApp.App.lesson && window.GGApp.App.lesson.state === "play")), `${tag}: Replay opens the finished lesson`);
    await page.click('#lsncard [data-act="lsn-exit"]'); await page.waitForTimeout(100);
    ok(await page.isVisible("#view-chapter") && (await page.$$("#view-chapter .cr.done:not(.first)")).length === ids.length, `${tag}: Exit back to the chapter; replaying kept it finished`);
    ok(await page.evaluate(() => !window.GGApp.App.lesson && !window.GGApp.App.match), `${tag}: leaving a lesson discards it`);

    // Brief 054 §B: Your first match.
    {
      const row = () => page.evaluate(() => { const r = document.querySelector("#view-chapter .cr.first, #view-chapter .cr.finale"); return r ? { cls: r.className, text: r.textContent.replace(/\s+/g, " ").trim(), go: !!r.querySelector(".cr-go"), rp: !!r.querySelector(".cr-rp") } : null; });
      let r = await row();
      ok(r && /\bnext\b/.test(r.cls) && r.go && /Your first match/i.test(r.text) && /5v5, Heavy units only, against the computer\./.test(r.text), `${tag}: chapter 1 done: Your first match is the next row, with Start ("${r && r.text}")`);
      await page.click("#view-chapter .cr.first .cr-go"); await page.waitForTimeout(120);
      const sheet = (await page.textContent("#fmsheet")).replace(/\s+/g, " ");
      ok(await page.isVisible("#fmsheet") && /Chapter 1 · Your first match/.test(sheet) && /A real match/.test(sheet) && /Nothing is dimmed and the dice are real\./.test(sheet), `${tag}: Start opens the sheet ("${sheet.trim().slice(0, 80)}…")`);
      ok(["Format5v5", "UnitsHeavy only", "OpponentThe computer", "Moves firstThe computer", "Your squadPicked for you; you place it"].every((x) => sheet.replace(/ /g, "").includes(x.replace(/ /g, ""))), `${tag}: the sheet's five rows`);
      await page.click('#fmsheet [data-act="first-back"]'); await page.waitForTimeout(80);
      ok(!(await page.isVisible("#fmsheet")) && (await page.isVisible("#view-chapter")), `${tag}: Back closes the sheet`);
      await page.click("#view-chapter .cr.first .cr-go"); await page.waitForTimeout(80);
      await page.click('#fmsheet [data-act="first-go"]'); await page.waitForTimeout(300);
      const m = await page.evaluate(() => { const A = window.GGApp.App, st = A.st, o = A.match.opts; return { view: A.view, phase: st.phase, lesson: !!A.match.lesson || !!A.lesson, size: o.size, squad: o.squadRule, first: o.first, pN: o.players.N, pS: o.players.S, brain: A.match.brains.N && A.match.brains.N.id, def: window.GGBrain.DEFAULT_OPPONENT, mine: st.units.filter((u) => u.team === "S").map((u) => u.card).sort().join(" "), id: A.match.id, keys: Object.keys(A.match).sort().join(","), live: (JSON.parse(localStorage.getItem("gg.live") || "null") || {}).id }; });
      ok(m.view === "play" && m.phase === "deploy" && !m.lesson, `${tag}: Start match opens deployment, a real match (${m.view}, ${m.phase})`);
      ok(m.size === 5 && m.squad === "heavy" && m.first === "N" && m.pS.type === "human" && m.pN.type === "bot" && m.brain === m.def, `${tag}: 5v5, Heavy only, you South, North the computer with the default opponent (${m.brain}), moving first`);
      ok(/^(H\w* ?)+$/.test(m.mine), `${tag}: your squad is Heavy only (${m.mine})`);
      ok(m.live === m.id && !/lesson|primer|first/i.test(m.keys), `${tag}: saved as the live match, nothing in its record marks the primer (${m.keys})`);
      ok(await page.evaluate(() => { const b = document.querySelector('#actions [data-act="deploy-fill"]'); return !!b && !b.classList.contains("lsn-dim") && !b.disabled; }), `${tag}: nothing is dimmed in the real match`);
      await page.click('#actions [data-act="deploy-fill"]'); await page.click('#actions [data-act="deploy-done"]'); await page.waitForTimeout(300);
      ok(await page.evaluate(() => window.GGApp.App.st.phase === "play"), `${tag}: deployed, the match is in play`);
      await page.waitForFunction(() => { const st = window.GGApp.App.st; return st.toMove === "S" || st.phase !== "play"; }, null, { timeout: 120000 }); await page.waitForTimeout(300);
      const t1 = await page.evaluate(() => { const st = window.GGApp.App.st, E = window.GGApp.E; return { turn: st.turn, cmd: st.cmd, full: E.commandFor(st, "S", "full"), botActed: st.actions.some((a) => a.type !== "deploy" && a.type !== "end" && a.uid && a.uid.startsWith("N-")) || st.actions.some((a) => a.type === "end") }; });
      ok(t1.turn === 1 && t1.cmd === t1.full && t1.botActed, `${tag}: the computer moved first; your first turn has full Command (${t1.cmd} of ${t1.full})`);
      await page.evaluate(() => window.GGApp.act({ type: "surrender", team: "S" })); await page.waitForTimeout(300);
      const fin = await page.evaluate((id) => ({ over: window.GGApp.App.st.phase === "over", listed: !!(JSON.parse(localStorage.getItem("gg.matches") || "{}"))[id], live: localStorage.getItem("gg.live") }), m.id);
      ok(fin.over && fin.listed, `${tag}: ended (resign): the match is in Matches`);
      await page.evaluate(() => { window.GGApp.App.ui.sheet = null; window.GGApp.show("chapter"); }); await page.waitForTimeout(120);
      r = await row();
      ok(r && /\bdone\b/.test(r.cls) && r.rp, `${tag}: after it ends, the row is done, with Replay (${r && r.cls})`);
      await page.click("#view-chapter .cr.first .cr-rp"); await page.waitForTimeout(100);
      ok(await page.isVisible("#fmsheet"), `${tag}: Replay opens the same sheet`);
      await page.click('#fmsheet [data-act="first-back"]');
      await page.reload(); await page.waitForFunction(() => document.querySelector('[data-act="go-learn"]'));
      await page.click('[data-act="go-learn"]'); await page.click('[data-act="lp-chapter"]');
      r = await row();
      ok(r && /\bdone\b/.test(r.cls), `${tag}: the row stays done after a reload`);
    }

    // A match in progress: Home order, and the match is untouched by a lesson.
    await page.evaluate(() => {
      const A = window.GGApp.App, D = window.GGData, rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
      const L = [{ id: "HM", card: "HM", fk: false }, { id: "HM2", card: "HM", fk: false }, { id: "LM", card: "LM", fk: false }, { id: "LR", card: "LR", fk: false }, { id: "HR", card: "HR", fk: false }];
      const m = { id: "mtest", started: new Date().toISOString(), rs, opts: { first: "N", players: { N: { type: "human" }, S: { type: "bot", brainId: "standard" } }, names: { N: "North", S: "South" }, lineups: { N: L, S: L }, seed: "t", format: "blitz5", size: 5 }, brains: { S: window.GGBrain.DEFAULT_BRAINS.standard }, actions: [], draws: 0 };
      localStorage.setItem("gg.live", JSON.stringify(Object.assign({ updated: new Date().toISOString() }, m)));
    });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-act="continue"]'));
    order = await homeOrder();
    ok(order[0] === "continue" && order[1] === "new" && order[2] === "go-learn", `${tag}: with a match in progress: Continue match, New game, Learn to play (${order.join(", ")})`);
    const live0 = await page.evaluate(() => localStorage.getItem("gg.live"));
    await page.click('[data-act="go-learn"]'); await page.click('[data-act="lp-chapter"]');
    await page.click(`#view-chapter .cr.done[data-id="${ids[1] || ids[0]}"] .cr-rp`); await page.waitForTimeout(150);
    await playSolution(); await page.waitForTimeout(150);
    await page.click('#lsnsheet [data-act="lsn-all"]'); await page.click("#view-chapter .backbar [data-act=go]"); await page.click("#view-learn .backbar [data-act=go]");
    ok(await page.isVisible('[data-act="continue"]') && (await page.evaluate(() => localStorage.getItem("gg.live"))) === live0, `${tag}: the match in progress is untouched by a lesson`);
    ok(errors.length === 0, `${tag}: no page errors (${errors.join("; ")})`);
    await ctx.close();
  }
  // Brief 053 §E.1, §G.4: every lesson's card title fits on one line at 360 px, read as the longest it can be in chapter 1
  // ("Lesson 13 of 13 · <name>"), with no ellipsis needed.
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } });
    const page = await ctx.newPage();
    await page.goto("file://" + path.join(boardDir, "index.html"));
    await page.waitForFunction(() => window.GGApp && window.GGPrimer && document.querySelector('[data-act="go-learn"]'));
    const ids = await page.evaluate(() => window.GGPrimer.PRIMER.lessons.map((l) => l.id));
    await page.evaluate((id) => window.GGApp.startLesson(id), ids[0]); await page.waitForTimeout(200);
    const fits = await page.evaluate(() => window.GGPrimer.PRIMER.lessons.map((l) => {
      const k = document.querySelector("#lsncard .lc-k"); k.textContent = `Lesson 13 of 13 · ${l.name}`;
      const cs = getComputedStyle(k);
      const rg = document.createRange(); rg.selectNodeContents(k);
      const w = Math.ceil(rg.getBoundingClientRect().width);   // the text's own width, not its box's
      return { name: l.name, fits: w <= k.clientWidth && k.scrollWidth <= k.clientWidth, oneLine: cs.whiteSpace === "nowrap" && k.getBoundingClientRect().height <= parseFloat(cs.lineHeight) + 1, w, room: k.clientWidth };
    }));
    for (const f of fits) ok(f.fits && f.oneLine, `360 px: "Lesson 13 of 13 · ${f.name}" fits on one line (${f.w} of ${f.room} px)`);
    await ctx.close();
  }
  await browser.close();
  console.log(`${n - fails}/${n} primer board checks passed`);
  if (fails) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
