/* Flagfall Arena — board app (Brief 045): wiring and start-up. Always loaded last: it runs what app.js's start-up
   ran, in the same order, once every other file has loaded. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, BR, Squad, $, FXD, ic, pickNote, toast, Store, WT, App, resetUi, Anim, show } = GGApp;   // core.js
  const { rebuild, beginDeploy, startMatch, rematchOf, startRematch, startWatch, recordText, loadMatches } = GGApp;   // matches.js
  const { pos, selOptions, revealHex, updateEdges } = GGApp;   // field.js
  const { wide, renderSheet } = GGApp;   // sheets.js
  const { hexPx, applyZoom, hexLine, copyHexLine, zoomTo, zoomStep, GS, tapsBlocked, gDown, gMove, gUp, gWheel,
    wantOrient } = GGApp;   // zoom.js
  const { finishAll, fxPaint, undo } = GGApp;   // overlay.js
  const { closeMenu, renderUnitbar, fitDots, PICK, SP_WORDS, spWords, reasonPill, renderActions } = GGApp;   // bars.js
  const { liveSummary, renderHome, loadSetup, settingsItems, renderSetup, onSetupInput, onSeg, setupNext,
    renderSettings, renderPrefs, renderPersona, onPersonaInput } = GGApp;   // newgame.js
  const { curPick, renderLineupCard, renderLineup, lineupNext } = GGApp;   // lineup.js
  const { Think, botTick, updateTurnLine, act } = GGApp;   // botturn.js
  const { onSheetInput, renderOpponent, onBrainInput, renderSheets } = GGApp;   // datasheets.js
  const { logRow, logDocked } = GGApp;   // matchlog.js
  const { render, onBoardTap, onPointerDown, onPointerMove, onPointerUp, trail, onAction } = GGApp;   // taps.js
  // ---------- Wiring ----------
  function wire() {
    // Brief 039 §4.8: a tap anywhere while beats play finishes them at once, then does what the tap does.
    let tapAt = null;
    document.addEventListener("pointerdown", (e) => { tapAt = [e.clientX, e.clientY]; }, true);
    document.addEventListener("pointerup", (e) => { const a = tapAt; tapAt = null; if (a && Anim.plays.length && App.view === "play" && Math.hypot(e.clientX - a[0], e.clientY - a[1]) <= 8) finishAll(); }, true);
    $("board").addEventListener("click", (e) => { if (App.ui.suppressClick || tapsBlocked()) return; const g = e.target.closest("[data-hex]"); if (g) onBoardTap(g.dataset.hex); });
    $("board").addEventListener("pointerdown", onPointerDown);
    // The trail also notes each press on an action button, so a press that never becomes a click shows up (fourth review).
    $("actions").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-act]"); if (b && App.view === "play") trail("press " + b.dataset.act + (b.disabled ? " (disabled)" : "")); }, true);
    // The Editor, 23 Nov: a click on the space around the field (not a hex) lets go of the tapped unit.
    $("fieldscroll").addEventListener("click", (e) => {
      if (tapsBlocked() || App.ui.suppressClick || e.target.closest("[data-hex]") || !App.st || App.view !== "play") return;
      const ui = App.ui;
      if (App.st.phase === "deploy") { if (ui.deploySel) { ui.deploySel = null; render(); } return; }
      const keep = ui.sheet && (ui.sheet.kind === "over" || ui.sheet.kind === "rematch");
      if (ui.sel || ui.ghost || ui.armed || (ui.sheet && !keep)) { ui.sel = null; ui.ghost = null; ui.armed = null; ui.spRow = false; if (ui.sheet && !keep) ui.sheet = null; render(); }
    });
    // A finger that starts on one of your units drags it instead of scrolling the field.
    $("board").addEventListener("touchstart", (e) => { if (App.ui.drag) e.preventDefault(); }, { passive: false });
    $("board").addEventListener("touchmove", (e) => { if (App.ui.drag) e.preventDefault(); }, { passive: false });
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", () => { if (App.ui.drag && App.ui.drag.active) { App.ui.drag = null; App.ui.ghost = null; render(); } else App.ui.drag = null; });
    $("fieldscroll").addEventListener("scroll", () => requestAnimationFrame(updateEdges), { passive: true });
    window.addEventListener("resize", () => requestAnimationFrame(() => { if (App.view === "play" && App.st) { applyZoom(); if (!App.ui.anim && (wantOrient().flip !== !!App.ui.flip || wantOrient().rot !== !!App.ui.rot)) render(); } updateEdges(); }));
    // Brief 018 §6: pan and pinch on the field; the wheel zooms about the pointer (desktop).
    $("fieldscroll").addEventListener("pointerdown", gDown);
    window.addEventListener("pointermove", gMove, { passive: false });
    window.addEventListener("pointerup", gUp); window.addEventListener("pointercancel", gUp);
    $("fieldscroll").addEventListener("wheel", gWheel, { passive: false });
    $("hexpill").addEventListener("click", (e) => { e.stopPropagation(); copyHexLine(); });   // Brief 042: only the pill takes the tap
    $("fieldscroll").addEventListener("touchmove", (e) => { if (GS.mode === "pan" || GS.mode === "pinch") e.preventDefault(); }, { passive: false });
    $("zoombtn").dataset.act = "zoom";
    // §2: the first touch or click anywhere after the tag shows sends it up; the touch still does what it does.
    $("namesbtn").innerHTML = ic("grid", 20); $("namesbtn").dataset.act = "names";
    $("edgeTop").dataset.act = "edge-top"; $("edgeBottom").dataset.act = "edge-bottom";
    $("scrim").addEventListener("click", () => { App.ui.sheet = null; App.ui.armed = null; render(); });
    document.body.addEventListener("click", (e) => {
      const s = e.target.closest("[data-seg]"); if (s && !s.disabled) { onSeg(s.dataset.seg, s.dataset.val); return; }
      const b = e.target.closest("[data-act]");
      if (b && b.getAttribute("aria-disabled") === "true" && App.view === "lineup") { if (b.dataset.act === "lineup-next") lineupNext(); else if (b.dataset.act === "lineup-mirror") GGApp.lineupMirror(); else if (b.dataset.act === "botpick-mirror") GGApp.boxMirror(); return; }   // Brief 030: the reason in the dark pill
      if (b && b.getAttribute("aria-disabled") === "true") { if (b.dataset.why === PICK) pickNote(); else if (b.dataset.why && b.dataset.pill) reasonPill(b.dataset.why); else if (b.dataset.why) toast(b.dataset.why); return; }   // Brief 005: say why
      if (b && !b.disabled) { onAction(b.dataset.act, b); return; }
      const row = e.target.closest("#roster tr[data-uid]");
      if (row && App.st && App.st.phase !== "deploy") { Object.assign(App.ui, { sel: row.dataset.uid, ghost: null, armed: null, sheet: null }); render(); const u = E.unitByUid(App.st, row.dataset.uid); if (u) revealHex(u.hex); }
    });
    $("view-setup").addEventListener("input", onSetupInput);
    $("view-setup").addEventListener("change", onSetupInput);
    $("view-settings").addEventListener("change", onSetupInput);
    $("psheet").addEventListener("input", onPersonaInput);
    $("psheet").addEventListener("change", onPersonaInput);
    $("pscrim").addEventListener("click", () => { App.personaSide = null; renderPersona(); });
    $("view-lineup").addEventListener("change", (e) => { if (e.target.dataset.keeper) { curPick().keeper = e.target.value; GGApp.keepEdit(); renderLineup(); } });
    ["view-units", "view-rules"].forEach((id) => { $(id).addEventListener("input", onSheetInput); $(id).addEventListener("change", (e) => {
      if (e.target.id === "rs-pick") {
        if (App.dirty) { e.target.value = App.editId; toast("Save or revert your changes before switching sets."); return; }
        App.editId = e.target.value; App.edit = E.clone(App.rulesets[App.editId]); Store.local("editId", App.editId); renderSheets(); return;
      }
      if (e.target.tagName === "SELECT") onSheetInput(e);
    }); });
    $("view-opponent").addEventListener("input", onBrainInput);
    $("view-opponent").addEventListener("change", (e) => {
      if (e.target.id !== "br-pick") return;
      if (App.brainDirty) { e.target.value = App.brainId; toast("Save or revert your changes before switching brains."); return; }
      App.brainId = e.target.value; App.brainEdit = E.clone(App.brains[App.brainId]); renderOpponent();
    });
    document.addEventListener("keydown", (e) => {
      if (App.view === "play" && App.st && !App.ui.menu && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) {   // Brief 018 §6: + and − zoom
        if (e.key === "+" || e.key === "=") { zoomStep(1); return; }
        if (e.key === "-" || e.key === "−" || e.key === "_") { zoomStep(-1); return; }
      }
      if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("bp-tap")) { e.preventDefault(); e.target.click(); return; }   // Brief 064-2: the bot box is a button
      if (e.key !== "Escape") return;
      if (App.view === "play" && App.ui.menu) { closeMenu(); return; }
      if (App.view === "setup" && App.personaSide) { App.personaSide = null; renderPersona(); return; }
      if (App.view === "lineup" && App.lineupCard) { const code = App.lineupCard; App.lineupCard = null; renderLineupCard(); const b = document.querySelector(`[data-act="lineup-card"][data-card="${code}"]`); if (b) b.focus(); return; }
      if (App.view === "play" && App.ui.sheet && App.ui.sheet.kind === "rematch") { App.ui.sheet = App.st && App.st.phase === "over" ? { kind: "over" } : null; render(); return; }   // Brief 029: Escape = Cancel (Brief 064: over a match in progress, back to the game)
      if (App.view === "play" && App.ui.sheet && App.ui.sheet.kind !== "over") { App.ui.sheet = null; App.ui.armed = null; App.ui.ghost = null; render(); return; }
      if (App.view === "play" && (App.ui.ghost || App.ui.armed)) { App.ui.ghost = null; App.ui.armed = null; render(); }   // Brief 017 §13: Escape cancels a hover preview
    });
    // Options menu: tapping the dim closes it. Lineup card: tapping the dim closes it.
    $("menudim").addEventListener("click", () => closeMenu());
    $("lscrim").addEventListener("click", () => { App.lineupCard = null; renderLineupCard(); });
    // The attack preview's grab handle: drag up opens the key, drag down closes it; a tap toggles it (Brief 009 §3a).
    let keyDrag = null;
    document.addEventListener("pointerdown", (e) => { const h = e.target.closest && !e.target.closest("#sheet .nb") && e.target.closest("#sheet .handle, #sheet .strip"); keyDrag = h ? { y: e.clientY } : null; });
    document.addEventListener("pointerup", (e) => {
      if (!keyDrag) return;
      const dy = e.clientY - keyDrag.y; keyDrag = null;
      if (Math.abs(dy) < 16) return;   // a tap: the click handler toggles
      App.ui.keySwiped = true; setTimeout(() => (App.ui.keySwiped = false), 400);
      const open = dy < 0;
      if (App.ui.keyOpen !== open) { App.ui.keyOpen = open; renderSheet(); }
    });
    window.addEventListener("resize", () => {
      if (App.view !== "play" || !App.st) return;
      const dk = wide() + ":" + logDocked();
      if (App.ui.dockKey !== dk) { App.ui.dockKey = dk; App.ui.logOverlay = false; render(); } else { fitDots(); renderUnitbar(); renderActions(); renderSheet(); }
    });   // phone ↔ desktop (Brief 025)
    window.addEventListener("beforeunload", (e) => { if (App.dirty || App.brainDirty) { e.preventDefault(); e.returnValue = ""; } });
  }

  // ---------- Start-up ----------
  async function boot() {
    wire();
    App.ui.names = !!Store.local("names");
    App.brains = E.clone(BR.DEFAULT_BRAINS); App.brainId = "standard"; App.brainEdit = E.clone(App.brains.standard);
    App.rulesets = { [D.DEFAULT_RULESET.id]: E.clone(D.DEFAULT_RULESET) };
    for (const p of (D.PRESETS || []).concat(D.CANDIDATES || [])) App.rulesets[p.id] = E.clone(p);   // Brief 055: the lab's candidates too, so their saved matches open; off the Rules lists
    App.editId = D.DEFAULT_RULESET.id; App.edit = E.clone(D.DEFAULT_RULESET);
    show("home");
    await Store.init();
    Object.assign(App.brains, await Store.sets("brains"));
    App.brainEdit = E.clone(App.brains[App.brainId]);
    const saved = await Store.rulesets();
    if (Object.keys(saved).length) {
      // A saved copy of the default set from before the 7v7 cards keeps its numbers but gains the missing cards.
      for (const id in saved) for (const code in D.DEFAULT_RULESET.cards) if (id === D.DEFAULT_RULESET.id && !saved[id].cards[code]) saved[id].cards[code] = E.clone(D.DEFAULT_RULESET.cards[code]);
      const presets = {}; for (const p of (D.PRESETS || []).concat(D.CANDIDATES || [])) presets[p.id] = E.clone(p);
      App.rulesets = Object.assign({ [D.DEFAULT_RULESET.id]: E.clone(D.DEFAULT_RULESET) }, presets, saved);
      const want = Store.local("editId");
      App.editId = App.rulesets[want] && !App.rulesets[want].candidate ? want : D.DEFAULT_RULESET.id;   // Brief 055: candidates are off the list
      App.edit = E.clone(App.rulesets[App.editId]);
    }
    const live = await Store.live();
    if (live && live.rs && Array.isArray(live.actions)) App.live = live;
    if (App.view === "home") renderHome();
    loadMatches();
    const spec = WT.fromQuery(location.search);
    if (spec) startWatch(spec, /[?&]fast=1/.test(location.search));
  }
  // For the build's screenshots only (a "?shots=1" link): lets a test script set up a position. Nothing reads it in play.
  if (/[?&]shots=1/.test(location.search)) { window.GGShots = { App, Think, botTick, updateTurnLine, render, act, show, rebuild, resetUi, onBoardTap, E, D, revealHex, beginDeploy, startMatch, onAction, Store, rematchOf, liveSummary, renderHome, undo, SP_WORDS, spWords, startRematch, setupNext, lineupNext, loadSetup, Squad, WT, settingsItems, Anim, FXD, fxPaint, pos, renderPrefs, selOptions, hexPx, hexLine, zoomStep, zoomTo, renderSettings, renderSetup, onSeg, recordText }; window.GGLogRow = logRow; }
  boot();
})();
