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
//   lessons 5, 6, 7 and 10 missed once each and retried, and every lesson's title line on one line at 360 px.
// - Brief 054: lesson 11 placed unit by unit on the deployment screen (Fill rest dimmed, Take back and Ready live), lesson
//   12 with real dice (no box on the bar) and missed once (End turn without attacking), lesson 13 on the last turn and
//   missed once (End turn at once: a draw); chapter 1 complete shows Your first match as the next row; Start, Back,
//   Start, Start match opens deployment with a Heavy-only squad (after abandoning a match in progress); the match is
//   in Matches; surrendering it marks the row done, with Replay opening the same sheet; the match is filed as any other.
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
      const path2 = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson; const b = P.build(P.lessonById(L.id), G.App.st.rs); return P.search(b).path; });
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
    /** Brief 054: the deployment lesson, placed by taps: a unit in the tray, then a hex; Take back once; Ready. */
    const playDeploy = async (id) => {
      const info = await page.evaluate(() => { const G = window.GGApp, st = G.App.st, L = G.App.lesson;
        return { phase: st.phase, side: L.built.side, mine: st.units.filter((u) => u.team === L.built.side).map((u) => ({ uid: u.uid, card: u.card })), zone: G.E.deployZone(st, L.built.side).filter((h) => h !== G.E.fieldOf(st).FLAG[L.built.side]),
          heavy: st.units.every((u) => window.GGSquad.weightOf(st.rs.cards[u.card]) === "Heavy"), tray: document.querySelectorAll('[data-act="deploy-pick"]').length }; });
      ok(info.phase === "deploy" && info.mine.length === 5 && info.heavy, `${tag}: ${id}: opens on the deployment screen, a Heavy-only squad of five (${info.mine.map((u) => u.card).join(", ")})`);
      ok(info.tray === info.mine.length, `${tag}: ${id}: the squad is in the tray (${info.tray})`);
      const btn = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#actions button[data-act]")].map((b) => [b.dataset.act, { dim: b.classList.contains("lsn-dim"), disabled: b.disabled }])));
      let b = await btn();
      ok(b["deploy-fill"] && b["deploy-fill"].dim && b["deploy-fill"].disabled, `${tag}: ${id}: Fill rest is dimmed`);
      ok(b["deploy-takeback"] && !b["deploy-takeback"].dim && b["deploy-done"] && !b["deploy-done"].dim, `${tag}: ${id}: Take back and Ready are live`);
      for (let k = 0; k < info.mine.length; k++) {
        await page.click(`[data-act="deploy-pick"][data-uid="${info.mine[k].uid}"]`); await page.waitForTimeout(40);
        await tapHex(info.zone[k]);
        if (k === 0) {   // Take back once, then place it again
          await page.click(`[data-act="deploy-pick"][data-uid="${info.mine[0].uid}"]`); await page.waitForTimeout(40);
          await page.click('#actions [data-act="deploy-takeback"]'); await page.waitForTimeout(60);
          ok(await page.evaluate((u) => !window.GGApp.App.ui.placements[u], info.mine[0].uid), `${tag}: ${id}: Take back returns a unit to the tray`);
          await page.click(`[data-act="deploy-pick"][data-uid="${info.mine[0].uid}"]`); await page.waitForTimeout(40);
          await tapHex(info.zone[0]);
        }
      }
      b = await btn();
      ok(b["deploy-done"] && !b["deploy-done"].disabled, `${tag}: ${id}: every unit placed: Ready is live`);
      await page.click('#actions [data-act="deploy-done"]'); await page.waitForTimeout(150);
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
      if (await page.evaluate(() => window.GGApp.App.st.phase === "deploy")) {
        ok(/Place all your units, then tap Ready/.test(cardText) && /within \d hexes of your flag/.test(cardText), `${tag}: ${id}: the card says how to deploy`);
        await playDeploy(id);
        ok(await page.isVisible("#lsnsheet") && /Lesson complete/i.test(await page.textContent("#lsnsheet")), `${tag}: ${id}: Ready with every unit placed: the lesson-done sheet`);
        ok(await page.evaluate(() => (window.GGApp.App.st.phase === "play")), `${tag}: ${id}: both sides deployed`);
        ok(await page.isVisible(`#lsnsheet [data-act="lsn-next"]`), `${tag}: ${id}: Next: the next lesson`);
        await page.click('#lsnsheet [data-act="lsn-all"]'); await page.waitForTimeout(150);
        ok(await page.isVisible(`#view-chapter .cr.done[data-id="${id}"] .cr-rp`), `${tag}: ${id}: its row is done, with Replay`);
        continue;
      }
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
          const real = await page.evaluate(() => window.GGPrimer.realDice(window.GGPrimer.lessonById(window.GGApp.App.lesson.id)));
          ok(await page.evaluate((r) => document.querySelectorAll(".ob .ob-steady").length === (r ? 0 : 1), real), real ? `${tag}: ${id}: real dice: the bar has no box` : `${tag}: ${id}: steady dice: the bar boxes the normal result`);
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
        ok(await page.evaluate(() => window.GGApp.App.st.actions.length === 0 && window.GGApp.App.lesson.state === "play" && window.GGApp.App.st.turn === window.GGApp.App.lesson.built.turn0), `${tag}: ${id}: Try again starts over`);
      }
      const turns = await page.evaluate(() => window.GGPrimer.turnsOf(window.GGPrimer.lessonById(window.GGApp.App.lesson.id)));
      const realDice = await page.evaluate(() => window.GGPrimer.realDice(window.GGPrimer.lessonById(window.GGApp.App.lesson.id)));
      if (realDice) {   // Brief 054: step in, open the attack sheet (the bar has no box), then attack with the real dice
        const path2 = await page.evaluate(() => { const G = window.GGApp, P = window.GGPrimer, L = G.App.lesson; return P.search(P.build(P.lessonById(L.id), G.App.st.rs)).path; });
        const atk = path2.find((a) => a.type === "attack");
        await tapActions(path2.filter((a) => a.type === "move"));
        await page.click('#actions [data-act="arm-attack"]'); await page.waitForTimeout(80);
        if (!(await page.$('#actions [data-act="attack-confirm"]'))) await tapHex(await hexOf(atk.target));
        ok(await page.evaluate(() => !window.GGApp.App.st.steadyDice && document.querySelectorAll(".ob").length > 0 && document.querySelectorAll(".ob .ob-steady").length === 0), `${tag}: ${id}: real dice: the attack bar shows, with no box`);
        await page.click('#actions [data-act="attack-confirm"]'); await page.waitForTimeout(150);
        const txt = (await page.textContent("#lsnsheet").catch(() => "")).replace(/\s+/g, " ");
        const dealt = await page.evaluate(() => window.GGPrimer.dealt(window.GGApp.App.lesson.built, window.GGApp.App.st));
        ok(new RegExp(`gave ${String(Math.round(dealt * 100) / 100).replace(".", "\\.")} damage`).test(txt), `${tag}: ${id}: the done line says what the dice gave ("${txt.trim().slice(0, 100)}")`);
      } else await playSolution();
      await page.waitForTimeout(150);
      if (turns > 1) ok(await page.evaluate(() => window.GGApp.App.st.turn === 2 && window.GGApp.App.st.actions.some((a) => a.type === "end")), `${tag}: ${id}: played across both turns`);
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
    ok((await page.$$("#view-chapter .cr.done")).length === ids.length, `${tag}: after reload every built lesson is done`);
    await page.click(`#view-chapter .cr.done[data-id="${ids[0]}"] .cr-rp`); await page.waitForTimeout(150);
    ok(await page.isVisible("#lsncard") && (await page.evaluate(() => window.GGApp.App.lesson && window.GGApp.App.lesson.state === "play")), `${tag}: Replay opens the finished lesson`);
    await page.click('#lsncard [data-act="lsn-exit"]'); await page.waitForTimeout(100);
    ok(await page.isVisible("#view-chapter") && (await page.$$("#view-chapter .cr.done")).length === ids.length, `${tag}: Exit back to the chapter; replaying kept it finished`);
    ok(await page.evaluate(() => !window.GGApp.App.lesson && !window.GGApp.App.match), `${tag}: leaving a lesson discards it`);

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

    // Brief 054 §B: chapter 1 complete shows Your first match as the next row; Start, Back, Start, Start match.
    const setup0 = await page.evaluate(() => localStorage.getItem("gg.setup") + "|" + localStorage.getItem("gg.lastGame"));
    await page.click('[data-act="go-learn"]');
    ok(/Next: Your first match/.test(await page.textContent("#view-learn .lp-ch.main")), `${tag}: Learn to play: Next: Your first match`);
    await page.click('[data-act="lp-chapter"]');
    const fin = await page.evaluate(() => { const r = document.querySelector("#view-chapter .cr-first"); return r ? { cls: r.className, text: r.textContent.replace(/\s+/g, " ").trim(), go: !!r.querySelector(".cr-go") } : null; });
    ok(fin && /\bnext\b/.test(fin.cls) && /Your first match/.test(fin.text) && /5v5, Heavy units only, against the computer\./.test(fin.text) && fin.go, `${tag}: the chapter's last row: Your first match, outlined, with Start (${fin && fin.text})`);
    await page.click('#view-chapter .cr-first .cr-go'); await page.waitForTimeout(100);
    const sheetText = (await page.textContent("#view-chapter .fm-sheet").catch(() => "")).replace(/\s+/g, " ");
    ok(/Chapter 1 · Your first match/i.test(sheetText) && /A real match/.test(sheetText) && /Nothing is dimmed and the dice are real\./.test(sheetText)
      && /Format\s*5v5/.test(sheetText) && /Units\s*Heavy only/.test(sheetText) && /Opponent\s*The computer/.test(sheetText) && /Moves first\s*You/.test(sheetText) && /Your squad\s*Picked for you; you place it/.test(sheetText), `${tag}: the sheet: "${sheetText.trim().slice(0, 120)}…"`);
    await page.click('#view-chapter .fm-sheet [data-act="first-back"]'); await page.waitForTimeout(80);
    ok(!(await page.$("#view-chapter .fm-sheet")) && await page.isVisible("#view-chapter"), `${tag}: Back closes the sheet`);
    await page.click('#view-chapter .cr-first .cr-go'); await page.waitForTimeout(80);
    await page.click('#view-chapter .fm-sheet [data-act="first-start"]'); await page.waitForTimeout(150);
    // A match is in progress (planted above): Start match asks first, as New game does, and files it as unfinished.
    ok(await page.isVisible("#dialog, .dlg, [data-dlg]") || !!(await page.$("[data-dlg=ok]")), `${tag}: Start match with a match in progress: asks to abandon it first`);
    await page.click("[data-dlg=ok]"); await page.waitForTimeout(250);
    const m = await page.evaluate(() => { const A = window.GGApp.App, st = A.st, m = A.match; return { view: A.view, phase: st && st.phase, size: m && m.opts.size, rule: m && m.opts.squadRule, first: m && m.opts.first, players: m && m.opts.players,
      brain: m && m.brains.N && m.brains.N.id, def: window.GGBrain.DEFAULT_OPPONENT, rs: m && m.rs.id, newest: window.GGPrimer.newestRules(window.GGData).id, lesson: !!(m && m.lesson), steady: !!(st && st.steadyDice),
      squad: st ? st.units.filter((u) => u.team === "S").map((u) => u.card).sort().join(",") : "", heavy: st ? st.units.every((u) => window.GGSquad.weightOf(st.rs.cards[u.card]) === "Heavy") : false,
      want: window.GGWatch.toLineup(m.rs, window.GGWatch.squadCounts(m.rs, 5, "heavy", "", "S", null)).map((x) => x.card).sort().join(","), tray: document.querySelectorAll('[data-act="deploy-pick"]').length, mtest: !!(window.GGApp.App.matches || []).find((x) => x.id === "mtest") || !!JSON.parse(localStorage.getItem("gg.matches") || "{}").mtest }; });
    console.log(`  ${tag}: Your first match: ${m.size}v${m.size}, squad rule ${m.rule}, ${m.first} first, North ${m.players && m.players.N.type} (${m.brain}), South ${m.players && m.players.S.type}; your squad ${m.squad}`);
    ok(m.view === "play" && m.phase === "deploy" && m.tray === 5, `${tag}: Start match opens deployment, the squad in the tray`);
    ok(m.size === 5 && m.rule === "heavy" && m.first === "S" && m.players.S.type === "human" && m.players.N.type === "bot" && m.brain === m.def && m.rs === m.newest, `${tag}: a 5v5 Heavy-only match, you South and first, North the computer with the default opponent, today's rules`);
    ok(m.heavy && m.squad === m.want && !m.lesson && !m.steady, `${tag}: your squad is the computer's Pick lineup under Heavy only (${m.squad}); a real match: no lesson, real dice`);
    ok(m.mtest, `${tag}: the match in progress was filed as unfinished`);
    ok(await page.evaluate((x) => localStorage.getItem("gg.setup") + "|" + localStorage.getItem("gg.lastGame") === x, setup0), `${tag}: your own New game choices are left as they were`);
    // Place the squad (Fill rest: nothing is dimmed in a real match) and Ready.
    ok(await page.evaluate(() => { const b = document.querySelector('#actions [data-act="deploy-fill"]'); return !!b && !b.classList.contains("lsn-dim"); }), `${tag}: Fill rest is live in the real match`);
    await page.click('#actions [data-act="deploy-fill"]'); await page.waitForTimeout(60);
    await page.click('#actions [data-act="deploy-done"]'); await page.waitForTimeout(200);
    ok(await page.evaluate(() => window.GGApp.App.st.phase === "play" && JSON.parse(localStorage.getItem("gg.live") || "null") && JSON.parse(localStorage.getItem("gg.live")).id === window.GGApp.App.match.id), `${tag}: the match is under way and saved as the live match`);
    // Leave it and come back later: Continue keeps it; then surrender (Matches) ends it.
    await page.reload(); await page.waitForFunction(() => document.querySelector('[data-act="continue"]'));
    await page.click('[data-act="continue"]'); await page.waitForTimeout(200);
    await page.waitForFunction(() => { const A = window.GGApp.App; return A.st && A.st.phase === "play" && A.match.opts.players[A.st.toMove].type === "human"; }, null, { timeout: 30000 });
    await page.click('[data-act="go-match"]').catch(() => {});
    if (!(await page.isVisible("#view-match"))) await page.evaluate(() => window.GGApp.show("match"));
    await page.waitForTimeout(100);
    ok(/Current match/.test(await page.textContent("#view-match")) && /Squad rule Heavy only/.test(await page.textContent("#view-match")), `${tag}: the match is in Matches (Current match, Squad rule Heavy only)`);
    await page.click('#view-match [data-act="surrender"]'); await page.waitForTimeout(80);
    await page.click("[data-dlg=ok]"); await page.waitForTimeout(300);
    const id1 = await page.evaluate(() => window.GGApp.App.match.id);
    ok(await page.evaluate((id) => !!JSON.parse(localStorage.getItem("gg.matches") || "{}")[id] && !!localStorage.getItem("gg.record." + id), id1), `${tag}: the ended match is filed under Matches with its record`);
    const rec = await page.evaluate((id) => JSON.parse(localStorage.getItem("gg.record." + id)), id1);
    ok(rec && !("lesson" in rec) && !JSON.stringify(rec).includes("primer") && !JSON.stringify(rec).includes("ch1."), `${tag}: nothing in its record says it came from the primer`);
    await page.evaluate(() => window.GGApp.show("learn")); await page.click('[data-act="lp-chapter"]');
    ok(await page.evaluate(() => { const r = document.querySelector("#view-chapter .cr-first"); return !!r && /\bdone\b/.test(r.className) && !!r.querySelector(".cr-rp"); }), `${tag}: once that match ends, the row is done, with Replay`);
    await page.click('#view-chapter .cr-first .cr-rp'); await page.waitForTimeout(80);
    ok(await page.isVisible("#view-chapter .fm-sheet"), `${tag}: Replay opens the same sheet`);
    await page.click('#view-chapter .fm-sheet [data-act="first-back"]');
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
