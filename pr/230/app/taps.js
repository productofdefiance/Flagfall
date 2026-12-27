/* Flagfall Arena — board app (Brief 045): the side column, the hint over the field, covers, taps on the field, drag
   to swap, and the actions. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, Bot, BR, $, esc, UI, sideName, fmt, ic, toast, Store, App, resetUi, Anim, iconKey, iconInline,
    teamColor, show, confirmBox } = GGApp;   // core.js
  const { isBot, rebuild, deployTeam, nextUnplaced, savePlaced, dropPlaced, beginDeploy, rematchSheet, rematchGo, recordText, replayResult,
    loadMatches, renderMatchView } = GGApp;   // matches.js
  const { fld, selOptions, targetsFor, previewRoute, renderBoard, revealHex, revealAbove, updateEdges } = GGApp;   // field.js
  const { rideNow, spTargets, spKey, spChoices, rideTap, spAction, attackSheet } = GGApp;   // ride.js
  const { wide, renderSheet } = GGApp;   // sheets.js
  const { deployFit, applyZoom, zoomStep, GS, tapsBlocked, moverNow, wantOrient, setOrient, turnAnim, renderTag,
    focusDue, turnFocus, scrollToEnd } = GGApp;   // zoom.js
  const { turnKeyNow, finishAll, undo } = GGApp;   // overlay.js
  const { renderTopbar, renderMenu, openMenu, closeMenu, renderUnitbar, named, spWords, reasonPill, renderActions,
    specialSheet } = GGApp;   // bars.js
  const { liveSummary, SETTINGS_DEFAULTS, loadSetup, saveSetup, changeSetup, renderSetup, swapEnds, setupNext, renderSettings,
    renderPersona, stepPersona } = GGApp;   // newgame.js
  const { curPick, botSide, renderLineupCard, renderLineup, lineupNext, openBotPick } = GGApp;   // lineup.js
  const { botTick, updateTurnLine, act } = GGApp;   // botturn.js
  const { saveRs, renderOpponent, saveBrain, renderSheets } = GGApp;   // datasheets.js
  const { toggleLog, renderLog } = GGApp;   // matchlog.js
  // ---------- Drawing: side column (desktop) ----------
  function renderSide() {
    const st = App.st, el = $("roster");
    if (st.phase === "deploy") { el.innerHTML = `<h3>Units</h3><p class="note">Shown once both sides have deployed.</p>`; return; }
    let h = `<h3>Units</h3><table><tbody>`;
    for (const t of ["N", "S"]) {
      h += `<tr class="teamhead" style="color:${teamColor(t)}"><td colspan="4">${esc(st.names[t])}</td></tr>`;
      for (const u of st.units.filter((x) => x.team === t)) {
        if (u.hp <= 0) { h += `<tr class="gone"><td>${esc(u.id)}</td><td></td><td>0</td><td></td></tr>`; continue; }
        const s = E.status(st, u);
        h += `<tr data-uid="${u.uid}" style="cursor:pointer"><td style="display:flex;align-items:center;gap:6px">${iconInline(iconKey(st.rs, u.card), teamColor(t), 16)}<b>${esc(u.id)}</b></td><td class="num">${u.hex}</td><td class="num">${fmt(s.hp)}/${s.maxHp}${s.dodge !== null && s.dodge !== undefined ? ` · ${s.dodge}%` : ""}</td><td>${[s.braced ? ic("brace", 14, "var(--brace)") : "", s.reloading ? ic("reload", 14, "var(--attack)") : "", s.warming ? ic("special", 14, "var(--gold)") : "", s.done ? ic("endunit", 14, "var(--muted)") : ""].join("")}</td></tr>`;
      }
    }
    el.innerHTML = h + `</tbody></table>`;
    // The match log's rows now live in the left panel (the Editor, 22 Nov), not a Recent list here.
  }

  // ---------- Hint over the field ----------
  function renderHint() {
    const st = App.st, ui = App.ui, el = $("hint"), o = st && st.phase === "play" ? selOptions() : null;
    let t = "";
    if (o && ui.ghost && o.moves[ui.ghost]) {
      t = "";   // Brief 017: the route, its badges and the Move button say it all
    } else if (o && ui.armed) { const r = rideNow(); t = r && r.kind === "charge" && !r.from ? "Tap an end hex or a target" : r && r.kind === "breakaway" ? (r.taps.length || r.strike ? "Tap the next enemy, or confirm" : (st.rs.switches.breakawayWeave ? "Tap enemies to hit on the way, then the strike" : "Tap enemies to ride over, then the strike")) : "Tap a target"; }   // Brief 026: words name the thing, not the mark; Brief 012: the ride's taps
    else if (o && o.evading) { const tg = E.unitByUid(st, o.evading); t = Object.keys(o.moves).length ? `Evade: step further from ${tg ? UI.unitName(st, tg) : "the target"}, or End unit` : `Can't evade: ${spWords(E.whyNoMove(st, E.unitByUid(st, ui.sel)))} · End unit`; }
    if (ui.pill && st && st.phase === "play") t = ui.pill;   // Brief 026: a tapped reason, for a moment
    el.hidden = !t || !!ui.sheet; el.textContent = t;
  }

  // ---------- Covers ----------
  function showCover(html) { $("coverbox").innerHTML = html; $("cover").hidden = false; }
  function renderCover() {
    const c = App.ui.cover;
    if (!c) { if (App.view === "play") $("cover").hidden = true; return; }
    if (c.kind === "deploy") showCover(`<h2>${sideName(c.team)} deploys</h2><p>${sideName(E.foeOf(c.team))}, look away. ${sideName(c.team)} places its units without seeing the other side.</p><button class="btn" data-act="cover-ok">I'm ${sideName(c.team)}</button>`);
    else if (c.kind === "start") showCover(`<h2>Both sides deployed</h2><p>${sideName(App.st.first)} moves first${App.match.opts.coin ? " (coin toss)" : ""}, with ${fmt(E.commandFor(App.st, App.st.first, "first"))} Command on turn 1.</p><button class="btn" data-act="cover-ok">Show the field</button>`);
  }

  function render() {
    if (App.view !== "play" || !App.st) return;
    const ui = App.ui, w = wantOrient();
    let anim = false;
    if (!ui.anim && (w.flip !== !!ui.flip || w.rot !== !!ui.rot)) {
      if (App.st.phase === "play" && !ui.cover && ui.orientSet) anim = true;   // a turn change (or a new view): the turn animation
      else setOrient(w);
    }
    ui.orientSet = true;
    if (App.st.phase !== "over") ui.lastMover = moverNow();
    if (!ui.sel) ui.spRow = false;   // Brief 026: the special row belongs to the tapped unit
    renderTopbar(); renderBoard(); renderUnitbar(); updateTurnLine(); renderActions(); renderSheet(); renderSide(); renderCover(); renderHint(); renderMenu();
    renderLog();   // the log panel first: it changes the field's width
    if (App.lesson) GGApp.renderLesson();   // Brief 046: the lesson card and sheets
    if (ui.deployView) deployFit();
    applyZoom(); renderTag();
    $("namesbtn").setAttribute("aria-pressed", ui.names ? "true" : "false");
    if (anim) { turnAnim(w, () => render()); return; }
    if (ui.anim) return;
    if (focusDue()) {   // Brief 056: a human side's turn opens on its furthest-forward unit (it replaces the opening scrollTo)
      const key = App.st.turn + App.st.toMove;
      App.ui.snapped = key; App.ui.scrollTo = null;
      requestAnimationFrame(() => { turnFocus(key); updateEdges(); });
    }
    else if (App.ui.scrollEnd) { const t = App.ui.scrollEnd; App.ui.scrollEnd = null; requestAnimationFrame(() => { scrollToEnd(t); updateEdges(); }); }
    else if (App.ui.scrollTo) { const h = App.ui.scrollTo; App.ui.scrollTo = null; requestAnimationFrame(() => { revealHex(h, true); updateEdges(); }); }
    else requestAnimationFrame(updateEdges);
    botTick();
  }

  // ---------- Taps on the field ----------
  function onBoardTap(hex) {
    const st = App.st, ui = App.ui;
    if (!st || ui.cover || rematchHeld()) return;
    if (st.phase === "deploy") {
      const t = deployTeam(), zone = new Set(E.deployZone(st, t));
      const occupant = Object.keys(ui.placements).find((uid) => ui.placements[uid] === hex);
      if (occupant) {
        if (ui.deploySel && ui.deploySel !== occupant && ui.placements[ui.deploySel]) {
          const h0 = ui.placements[ui.deploySel]; ui.placements[occupant] = h0; ui.placements[ui.deploySel] = hex; ui.deploySel = nextUnplaced(t);
        } else if (ui.deploySel && ui.deploySel !== occupant) {
          delete ui.placements[occupant]; ui.placements[ui.deploySel] = hex; ui.deploySel = occupant;
        } else ui.deploySel = ui.deploySel === occupant ? nextUnplaced(t) : occupant;
      } else if (ui.deploySel && zone.has(hex)) { ui.placements[ui.deploySel] = hex; ui.deploySel = nextUnplaced(t); }
      else if (zone.has(hex)) toast("Pick a unit from the bench first.");
      else toast(`${hex} is outside ${sideName(t)}'s deployment area.`);
      savePlaced(); render(); return;
    }
    if (st.phase === "over") { const here = E.alive(st).find((u) => u.hex === hex); ui.sel = here ? here.uid : null; render(); return; }
    ui.confirmEnd = false;
    const here = E.alive(st).find((u) => u.hex === hex);
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    const o = selOptions();
    if (o) {
      if (ui.armed === "special" && o.special && rideTap(st, sel, o, hex, here)) return;   // Brief 012: Charge's end hex, Breakaway's taps
      // Brief 041: Arc Hit armed on v3.12. A legal hex centre (empty, or a friend's hex: the tap aims, it doesn't select
      // the friend) opens the sheet; an empty hex that isn't legal gives the engine's reason; a friend on a hex that
      // isn't a legal centre selects as before (Cancel the special first to switch units on a legal one).
      if (ui.armed === "special" && o.special && o.special.centres && E.specialOf(st, sel) === "arcHit") {
        if (o.special.centres.some((c) => c.centre === hex) && (!here || here.team === sel.team)) { ui.sheet = specialSheet("@" + hex); ui.ghost = null; render(); revealAbove(sel.hex); return; }
        if (!here) { reasonPill(E.arcCentreWhy(st, sel, hex) || "No enemy in that arc"); return; }
      }
      if (here && here.team !== sel.team && ui.armed === "special" && o.special) {   // Brief 011: fire at a ringed target
        if (spTargets(st, sel, o).some((x) => x.target === here.uid)) { ui.sheet = specialSheet(here.uid); ui.ghost = null; render(); revealAbove(sel.hex); return; }
      }
      if (here && here.team !== sel.team && ui.armed !== "special") {
        const a = targetsFor(o, ui.armed).find((x) => x.target === here.uid);
        if (a) { ui.sheet = attackSheet(here.uid); ui.ghost = null; render(); revealAbove(sel.hex); return; }
      }
      if (hex === fld().FLAG[E.foeOf(sel.team)] && o.pull) { ui.sheet = { kind: "pull" }; ui.ghost = null; ui.armed = null; render(); revealAbove(sel.hex); return; }
      if (!here && !ui.armed && !o.moves[hex] && E.card(st, sel).mounted && hex === fld().FLAG[sel.team]) {   // Brief 012 (4.2): refused, with the engine's reason
        const r = E.act(E.clone(st), { type: "move", uid: sel.uid, to: hex }); reasonPill(r.ok ? null : r.error); return;
      }
      if (!here && !ui.armed && o.moves[hex]) {
        if (ui.ghost === hex) { act({ type: "move", uid: sel.uid, to: hex }); return; }
        ui.ghost = hex; ui.sheet = null; render(); return;
      }
    }
    ui.ghost = null; ui.armed = null; ui.sheet = null; ui.spRow = false;
    if (o && o.evading && here && here.team === sel.team && here.uid !== sel.uid && !banked()) endEvade(sel.uid);   // v3.3 (v3.14: the Evade waits)
    ui.sel = here ? (ui.sel === here.uid ? null : here.uid) : null;
    render();
  }
  /** v3.3: picking another unit ends a pending Evade, as End unit does. */
  function endEvade(uid) { const keep = App.ui.sel; act({ type: "done", uid }); App.ui.sel = keep; }
  /** v3.14 (bankEvade, Brief 050): a pending Evade lasts until the turn ends, so picking another unit keeps it. */
  const banked = () => !!(App.st && App.st.rs.switches && App.st.rs.switches.bankEvade);

  // ---------- Drag one unit onto a friend to swap ----------
  function onPointerDown(e) {
    const g = e.target.closest(".unit"); const st = App.st;
    if (!g || !st || st.phase !== "play" || isBot(st.toMove) || rematchHeld()) return;
    const u = E.unitByUid(st, g.dataset.uid);
    if (!u || u.team !== st.toMove || u.done) return;
    App.ui.drag = { uid: u.uid, x: e.clientX, y: e.clientY, active: false };
    // Capture on the whole field: the token under the finger is redrawn during the drag, and a touch
    // whose target vanishes would otherwise be cancelled.
    try { $("board").setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
  }
  function hexAt(x, y) { const el = document.elementFromPoint(x, y), g = el && el.closest("#board [data-hex]"); return g ? g.dataset.hex : null; }
  function onPointerMove(e) {
    const d = App.ui.drag;
    // Brief 017 §13 (desktop, a mouse): pointing at a move hex shows the full first-tap preview; one click moves.
    if (GS.mode === "pan" || GS.mode === "pinch") return;
    if (!d && e.pointerType === "mouse" && wide() && App.st && App.view === "play" && !App.ui.armed && !(App.ui.sheet && App.ui.sheet.kind !== "info")) {
      const o = selOptions(), h = hexAt(e.clientX, e.clientY);
      const g = o && h && o.moves[h] && !E.alive(App.st).some((u) => u.hex === h) ? h : null;
      if (g !== App.ui.ghost && (g || App.ui.hoverGhost)) { App.ui.ghost = g; App.ui.hoverGhost = !!g; renderBoard(); renderUnitbar(); renderActions(); renderSheet(); renderHint(); }
      return;
    }
    if (!d) {   // Brief 011: while a special is armed, hovering a target outlines Arc Hit's arc
      if (App.ui.armed !== "special" || !App.st) return;
      const h = hexAt(e.clientX, e.clientY), x = h && E.alive(App.st).find((u) => u.hex === h), o = selOptions();
      const id = h && o && o.special && (o.special.centres || []).some((c) => c.centre === h) ? "@" + h : x ? x.uid : null;   // Brief 041: a hex centre outlines its arc
      if (id !== App.ui.spHover) { App.ui.spHover = id; renderBoard(); }
      return;
    }
    if (!d.active && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) {
      const o0 = selOptions(); if (o0 && o0.evading && App.ui.sel !== d.uid && !banked()) endEvade(App.ui.sel);   // v3.3 (v3.14: the Evade waits)
      d.active = true; App.ui.sel = d.uid; App.ui.ghost = null; App.ui.armed = null; App.ui.sheet = null; App.ui.spRow = false; render();
    }
    if (!d.active) return;
    e.preventDefault();
    // Show where the unit would land while the finger is over a reachable hex.
    const h = hexAt(e.clientX, e.clientY), o = selOptions();
    const g = o && h && o.moves[h] && !E.alive(App.st).some((u) => u.hex === h) ? h : null;
    if (g !== App.ui.ghost) { App.ui.ghost = g; renderBoard(); renderUnitbar(); renderHint(); }
  }
  function onPointerUp(e) {
    const d = App.ui.drag; App.ui.drag = null;
    if (!d) return;
    App.ui.suppressClick = true; setTimeout(() => (App.ui.suppressClick = false), 60);
    // A press on your own unit that didn't drag is a tap (the browser's own click is blocked so the field doesn't scroll).
    if (!d.active) { const h0 = hexAt(e.clientX, e.clientY); if (h0 && !tapsBlocked() && Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 8) onBoardTap(h0); return; }
    const st = App.st, o = selOptions(), h = hexAt(e.clientX, e.clientY);
    App.ui.ghost = null;
    if (!o || !h || h === E.unitByUid(st, d.uid).hex) { render(); return; }
    const here = E.alive(st).find((x) => x.hex === h);
    // Drop on a reachable empty hex: move. On a friend next to it: swap. On a target: open the attack preview.
    if (!here && o.moves[h]) { act({ type: "move", uid: d.uid, to: h }); return; }
    if (here && here.team === st.toMove) {
      if (o.swaps.includes(here.uid)) { act({ type: "swap", uid: d.uid, with: here.uid }); return; }
      toast("Swap needs a friend next to it and the Stamina for both moves.");
    } else if (here && targetsFor(o).some((a) => a.target === here.uid)) {
      App.ui.sheet = attackSheet(here.uid); render(); revealAbove(E.unitByUid(st, d.uid).hex); return;
    } else if (here) toast(`${UI.unitName(st, E.unitByUid(st, d.uid))} cannot attack that unit from here.`);
    else toast(`${UI.unitName(st, E.unitByUid(st, d.uid))} cannot reach ${h}.`);
    render();
  }

  // ---------- Actions ----------
  /** A short trail of the last button presses and what they did, copied with the match record (fourth review: to see
      what happened when a press seems to do nothing). Never saved with the match, never read by the rules. */
  const TRAIL = [];
  function trail(what) { TRAIL.push(new Date().toISOString().slice(11, 19) + " " + what); if (TRAIL.length > 40) TRAIL.shift(); }
  const BOT_TURN_LOCKED = new Set(["move-confirm", "attack-confirm", "pull-confirm", "special-confirm", "sp-big", "sp-warm", "brace", "done", "swap", "undo", "end", "menu-surrender"]);
  /** Brief 064: the rematch sheet is open over a match still in progress (opened from the game menu). */
  const rematchHeld = () => !!(App.view === "play" && App.st && App.st.phase !== "over" && App.ui.sheet && App.ui.sheet.kind === "rematch");
  /** A match in progress is abandoned before a new one starts, after asking (New game; Brief 054: Your first match too).
      Returns false when the player keeps it. */
  async function abandonCurrent() {
    const cur = App.match && App.st && App.st.phase !== "over" && !App.match.lesson ? App.match : (liveSummary() ? App.live : null);
    if (!cur) return true;
    if (!(await confirmBox("Abandon the match in progress?", "It is saved under Matches as unfinished.", "Abandon and start new", "danger"))) return false;
    if (!App.match || App.match.id !== cur.id) { App.match = E.clone(cur); rebuild(); }
    GGApp.fileAbandoned(App.match, App.st);   // Brief 029: never re-file a finished match
    App.match = null; App.st = null; Store.clearLive();
    return true;
  }
  async function onAction(a, el) {
    const ui = App.ui, st = App.st;
    if (App.view === "play" && st) trail(`${a}${el && el.dataset.target ? " → " + el.dataset.target : ""} (sel ${ui.sel || "-"}, sheet ${ui.sheet ? ui.sheet.kind : "-"}, armed ${ui.armed || "-"}, actions ${App.match ? App.match.actions.length : 0})`);
    if (a !== "end" && ui.confirmEnd) { ui.confirmEnd = false; if (App.view === "play") renderActions(); }
    // Brief 034 §1.5: the screen stays live while the bot thinks, but nobody acts for the bot's side or ends its turn.
    if (App.view === "play" && st && st.phase === "play" && isBot(st.toMove) && BOT_TURN_LOCKED.has(a)) return;
    // Brief 064: while the rematch sheet is open over a match in progress, the match holds: nothing is played under it.
    if (rematchHeld() && (BOT_TURN_LOCKED.has(a) || /^deploy-/.test(a))) return;
    if (GGApp.onPrimerAction(a, el)) return;   // Brief 046: the primer's buttons
    switch (a) {
      case "go": {
        const to = el.dataset.to;
        if ((App.view === "units" || App.view === "rules") && App.dirty && !(await confirmBox("Leave without saving?", "Your rule-set changes are not saved.", "Leave", "danger"))) break;
        if (App.view === "opponent" && App.brainDirty && !(await confirmBox("Leave without saving?", "Your brain changes are not saved.", "Leave", "danger"))) break;
        if (App.view === "units" || App.view === "rules") { App.edit = E.clone(App.rulesets[App.editId]); App.dirty = false; }
        if (App.view === "opponent") { App.brainEdit = E.clone(App.brains[App.brainId]); App.brainDirty = false; }
        show(to); break;
      }
      case "go-units": if (App.view !== "rules") App.sheetBack = el.dataset.from || "home"; show("units"); break;
      case "go-rules": show("rules"); break;
      case "go-opponent": show("opponent"); break;
      case "go-match": loadMatches(); show("match"); break;
      case "continue": {
        if (App.live && (!App.match || App.match.id !== App.live.id)) { App.match = E.clone(App.live); App.live = App.match; rebuild(); resetUi(); if (App.st.phase === "deploy") beginDeploy(); else App.ui.scrollTo = fld().centre; }
        show("play"); break;
      }
      case "new": {
        if (!(await abandonCurrent())) break;
        App.rematch = null;
        App.setup = loadSetup(); App.botPicks = {}; App.setupScroll = 0;
        show("setup"); break;
      }
      case "seed-new": App.setup.seed = E.makeSeed(); renderSetup(); toast("New seed."); break;   // this game only; Each game is unchanged (Round 16)
      case "seed-copy": {
        const v = App.setup.seed;
        try { await navigator.clipboard.writeText(v); toast("Seed copied."); } catch (e) { toast("Seed: " + v); }
        break;
      }
      case "setup-next": setupNext(); break;
      case "go-settings": show("settings"); break;
      case "settings-reset": {   // every Game settings choice back to its default, no confirm
        changeSetup(() => Object.assign(App.setup, E.clone(SETTINGS_DEFAULTS), { keptSeed: null }));
        for (const t of ["N", "S"]) App.setup.players[t].brainId = "default";
        saveSetup(); renderSettings(); break;
      }
      case "swap-ends": swapEnds(); break;
      case "pick-era": toast("TEST is the only era for now."); break;
      case "pick-region": toast("TEST is the only region for now."); break;
      case "pick-difficulty": toast("TEST is the only difficulty for now."); break;
      case "pick-persona": stepPersona(el.dataset.side); break;
      case "persona-open": App.personaSide = el.dataset.side; renderPersona(); break;
      case "persona-done": App.personaSide = null; renderPersona(); break;
      case "persona-default": { const p = App.setup.players[App.personaSide]; if (p) { p.persona = { preset: "default", custom: null }; saveSetup(); renderPersona(); renderSetup(); } break; }
      case "pick-plus": { const p = curPick(); p.counts[el.dataset.card] = (p.counts[el.dataset.card] || 0) + 1; GGApp.keepEdit(); App.lineupShortAt = 0; renderLineup(); renderLineupCard(); break; }
      case "pick-minus": { const p = curPick(); p.counts[el.dataset.card] = Math.max(0, (p.counts[el.dataset.card] || 0) - 1); GGApp.keepEdit(); App.lineupShortAt = 0; renderLineup(); renderLineupCard(); break; }
      case "lineup-next": lineupNext(); break;
      case "lineup-mirror": GGApp.lineupMirror(); break;   // Brief 064
      case "lineup-reset": {   // Brief 029 §5: every unit count to 0; an old preset's Flagkeeper stays; no confirm
        const p = curPick(); if (!p) break;
        for (const c in p.counts) p.counts[c] = 0;   // Clear (Brief 064-2; Reset before): empties the squad on your screen and on the bot's
        GGApp.keepEdit();
        App.lineupShortAt = 0; App.lineupCard = null; renderLineupCard(); renderLineup(); break;
      }
      case "botpick-open": case "botpick-edit": openBotPick(); break;
      case "botpick-mirror": GGApp.boxMirror(); break;   // Brief 064-2: the bot box's Mirror
      case "botpick-reset": GGApp.boxReset(); break;   // Brief 064-2: the bot box's Reset (was Clear)
      case "botpick-clear": { const bs = botSide(); if (bs && App.botPicks) delete App.botPicks[bs]; renderLineup(); break; }
      case "botpick-back": App.lineupMode = "human"; App.botEdit = null; App.lineupSide = App.botReturn; App.lineupCard = null; show("lineup"); break;
      case "rematch-back": {   // Brief 029 §3: the Lineup screen's top arrow during a rematch: back to the sheet, choices as left
        const r = App.rematch; if (!r) { show("setup"); break; }
        App.rematch = null; $("cover").hidden = true;
        App.match = r.from; rebuild(); resetUi();
        if (App.st.phase === "deploy") beginDeploy();   // Brief 064: a rematch asked for during deployment: the bench again, as Continue does
        App.ui.sheet = r.c; show("play"); break;
      }
      case "rematch": ui.sheet = rematchSheet(); render(); break;
      case "rm-set": if (ui.sheet && ui.sheet.kind === "rematch") { ui.sheet[el.dataset.k] = el.dataset.v === "1"; renderSheet(); } break;
      case "rm-cancel": ui.sheet = st && st.phase === "over" ? { kind: "over" } : null; render(); break;   // Brief 064: over a match in progress, back to the game
      case "rm-go": rematchGo(); break;
      case "rm-seed-copy": {
        const sh = ui.sheet; if (!sh || sh.kind !== "rematch") break;
        const v = sh.dice ? App.match.opts.seed : sh.newSeed;
        try { await navigator.clipboard.writeText(v); toast("Seed copied."); } catch (e) { toast("Seed: " + v); }
        break;
      }
      case "cover-ok": $("cover").hidden = true; if (App.view === "play") { ui.cover = null; render(); } break;
      case "zoom": zoomStep(); break;
      case "log": toggleLog(); break;
      case "logrow": {
        const i = +el.dataset.i; if (!el.hasAttribute("aria-expanded")) break;
        ui.logRows = ui.logRows || {}; ui.logRows[i] = !ui.logRows[i];
        if (App.view === "match") renderMatchView(); else renderLog();
        break;
      }
      case "names": ui.names = !ui.names; Store.local("names", ui.names); renderBoard(); $("namesbtn").setAttribute("aria-pressed", ui.names ? "true" : "false"); break;
      case "edge-top": $("fieldscroll").scrollBy({ top: -$("fieldscroll").clientHeight * 0.7, behavior: "smooth" }); break;
      case "edge-bottom": $("fieldscroll").scrollBy({ top: $("fieldscroll").clientHeight * 0.7, behavior: "smooth" }); break;
      // deploy
      case "deploy-pick": ui.deploySel = el.dataset.uid; render(); if (ui.placements[ui.deploySel]) revealHex(ui.placements[ui.deploySel]); break;
      case "deploy-takeback": delete ui.placements[ui.deploySel]; savePlaced(); render(); break;
      case "deploy-fill": {
        const t = deployTeam(), auto = Bot.deploy(st, t, BR.DEFAULT_BRAINS.standard, () => 0.5);
        const taken = new Set(Object.values(ui.placements));
        const free = E.deployZone(st, t).filter((h) => !taken.has(h)).sort((a, b) => fld().dist(a, fld().centre) - fld().dist(b, fld().centre));
        for (const u of st.units.filter((x) => x.team === t && !ui.placements[x.uid])) {
          let h = auto[u.uid]; if (!h || taken.has(h)) h = free.find((x) => !taken.has(x));
          ui.placements[u.uid] = h; taken.add(h);
        }
        ui.deploySel = null; savePlaced(); render(); break;
      }
      case "deploy-done": {
        const t = deployTeam();
        const r = E.act(st, { type: "deploy", team: t, placements: ui.placements });
        if (!r.ok) { toast(named(st, r.error)); render(); break; }
        App.match.actions = E.clone(st.actions);
        ui.deploySel = null; dropPlaced();
        beginDeploy(); Store.saveLive(App.match);
        if (App.match.lesson) GGApp.lessonAfter();   // Brief 054: a lesson that starts at deployment is decided at Ready
        render(); break;
      }
      // play
      case "arm-attack": case "arm-reach": {
        const kind = a === "arm-attack" ? "attack" : "reach";
        ui.armed = ui.armed === kind ? null : kind; ui.ghost = null; ui.sheet = null;
        const o = selOptions(), list = o ? targetsFor(o, kind) : [];
        if (ui.armed && list.length === 1) ui.sheet = attackSheet(list[0].target);
        render(); if (ui.sheet) revealAbove(E.unitByUid(st, ui.sel).hex); break;
      }
      case "special": {   // Brief 026 §2–4: Unused → warms up at once; Charged → the special row
        const o = selOptions(); if (!o || !o.special) break;
        if (o.special.state === "Charged") {
          if (ui.spRow) { ui.spRow = false; ui.armed = null; ui.sheet = null; ui.ghost = null; render(); break; }   // a second tap closes it
          ui.spRow = true; ui.armed = null; ui.ghost = null; ui.sheet = null; ui.ride = null;
          if (spChoices(o).length === 1) { ui.armed = "special"; ui.sheet = specialSheet(spKey(spChoices(o)[0])); }   // one target (no hex centre): its sheet at once
          render(); if (ui.sheet) revealAbove(E.unitByUid(st, ui.sel).hex); break;
        }
        if (o.special.state === "Unused" && o.special.warmup) act({ type: "warmup", uid: ui.sel });
        break;
      }
      case "sp-big": {   // the big special: several targets → ring them; no target → the reason in the dark pill
        const o = selOptions(); if (!o || !o.special || o.special.state !== "Charged") break;
        if (!o.special.targets.length) { reasonPill(el.dataset.why); break; }
        if (spChoices(o).length === 1) { ui.armed = "special"; ui.sheet = specialSheet(spKey(spChoices(o)[0])); render(); revealAbove(E.unitByUid(st, ui.sel).hex); break; }
        ui.armed = ui.armed === "special" ? null : "special"; ui.sheet = null; ui.ghost = null; ui.ride = null; render(); break;
      }
      case "sp-warm": {   // Warm up in the special row: warms up at once and keeps the row open (§3)
        const uid = ui.sel, r = act({ type: "warmup", uid });
        if (r.ok && ui.sel === uid) { ui.spRow = true; render(); }
        break;
      }
      case "special-confirm": {
        const target = (el && el.dataset.target) || (ui.sheet && ui.sheet.kind === "special" && ui.sheet.target);
        if (target) act(spAction(st, E.unitByUid(st, ui.sel), target));   // Brief 012: with Charge's end hex or Breakaway's taps
        break;
      }
      case "move-confirm": { const r = previewRoute(); if (r) act({ type: "move", uid: ui.sel, to: ui.ghost }); break; }
      case "attack-confirm": {
        // The red button carries the attack it shows (fourth review: a press that "did nothing"), so it never depends on
        // the preview still being open; and it never fails silently.
        const uid = (el && el.dataset.uid) || ui.sel, target = (el && el.dataset.target) || (ui.sheet && ui.sheet.kind === "attack" && ui.sheet.target);
        if (!uid || !target) { toast("No attack to make: pick a target first."); trail("attack-confirm: no target"); break; }
        const r = act({ type: "attack", uid, target });
        if (!r.ok) trail("attack-confirm refused: " + r.error);
        break;
      }
      case "pull-confirm": act({ type: "pull", uid: ui.sel }); break;
      case "brace": act({ type: "brace", uid: ui.sel }); break;
      case "done": act({ type: "done", uid: ui.sel }); break;
      case "swap": act({ type: "swap", uid: ui.sel, with: el.dataset.with }); break;
      case "undo": undo(); break;
      case "end":
        if (!ui.confirmEnd) { ui.confirmEnd = true; renderActions(); break; }
        act({ type: "end" }); break;
      case "info": if (ui.sel) { ui.sheet = { kind: "info", uid: ui.sel }; render(); } break;
      case "sheet-close":
        if (ui.sheet && ui.sheet.kind === "info" && ui.sheet.back) { ui.sheet = ui.sheet.back; render(); break; }   // back to the preview it was opened from
        ui.sheet = null; ui.armed = null; ui.ghost = null; ui.spRow = false; render(); break;
      case "card": if (a && el && el.dataset.uid) { ui.sheet = { kind: "info", uid: el.dataset.uid, back: ui.sheet }; render(); } break;   // Brief 025 §6.1: a name in the sheet opens that unit's card
      // Options menu (Brief 009)
      case "options": if (ui.menu) closeMenu(); else openMenu(); break;
      case "menu-close": closeMenu(); break;
      case "menu-match": closeMenu(false); show("match"); break;
      case "menu-rules": closeMenu(false); App.sheetBack = "play"; show("units"); break;
      case "menu-settings": closeMenu(false); show("prefs"); break;
      case "skip":   // Brief 039 §11.2: the rest of this bot turn with no animation and no pauses
        if (!(st && st.phase === "play" && isBot(st.toMove))) break;
        Anim.skip = turnKeyNow(); finishAll(true);
        if (App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }
        render(); break;
      case "menu-home": closeMenu(false); show("home"); break;
      case "menu-rematch":   // Brief 064: the rematch sheet over the match in progress; the match holds while it is open
        closeMenu(false);
        if (GGApp.inProgress(App.match, st)) { Object.assign(ui, { sheet: rematchSheet(), sel: null, ghost: null, armed: null, spRow: false }); render(); }
        break;
      case "menu-surrender": {
        closeMenu();
        if (st.phase === "play" && !isBot(st.toMove) && (await confirmBox(`${sideName(st.toMove)} surrenders?`, "The match ends and is saved.", "Surrender", "danger"))) act({ type: "surrender", team: st.toMove });
        break;
      }
      case "key-open": ui.sheet = { kind: "key" }; render(); break;   // Brief 025: from the unit bar's handle
      case "key-close": ui.sheet = null; render(); break;
      case "key-toggle": if (!App.ui.keySwiped) { ui.keyOpen = !ui.keyOpen; renderSheet(); } App.ui.keySwiped = false; break;
      // Lineup unit card (Brief 009)
      case "lineup-card": App.lineupCard = el.dataset.card; renderLineupCard(); break;
      case "lineup-card-close": App.lineupCard = null; renderLineupCard(); break;
      case "surrender": if (await confirmBox(`${sideName(st.toMove)} surrenders?`, "The match ends and is saved.", "Surrender", "danger")) { act({ type: "surrender", team: st.toMove }); show("play"); } break;
      case "copy-record": {
        const rec = recordText(App.match, App.st.result);
        try { await navigator.clipboard.writeText(rec); toast("Match record copied. Paste it into the chat."); }
        catch (e) { show("match"); const ta = $("record"); if (ta) { ta.value = rec; ta.hidden = false; ta.select(); } toast("Select the text and copy it."); }
        break;
      }
      case "copy-finished": {
        const m = await Store.record(el.dataset.id);
        if (!m) { toast("This match was saved before Build 3 on this device only, so its moves weren't kept. Nothing to copy."); break; }
        const rec = recordText(m, replayResult(m));
        try { await navigator.clipboard.writeText(rec); toast("Match record copied. Paste it into the chat."); }
        catch (e) { const ta = $("record-finished"); if (ta) { ta.value = rec; ta.hidden = false; ta.select(); } toast("Select the text and copy it."); }
        break;
      }
      // data sheets
      case "br-save": saveBrain(false); break;
      case "br-saveas": saveBrain(true); break;
      case "br-revert": App.brainEdit = E.clone(App.brains[App.brainId]); App.brainDirty = false; renderOpponent(); break;
      case "br-delete": {
        const id = App.brainId, name = App.brains[id].name;
        if (!(await confirmBox(`Delete “${name}”?`, "", "Delete", "danger"))) break;
        delete App.brains[id]; App.brainId = Object.keys(App.brains)[0]; App.brainEdit = E.clone(App.brains[App.brainId]); App.brainDirty = false;
        renderOpponent(); Store.deleteSet("brains", id).catch(() => {}); toast(`Deleted “${name}”.`); break;
      }
      case "rs-save": saveRs(false); break;
      case "rs-saveas": saveRs(true); break;
      case "rs-revert": App.edit = E.clone(App.rulesets[App.editId]); App.dirty = false; renderSheets(); break;
      case "rs-delete": {
        const id = App.editId, name = App.rulesets[id].name;
        if (!(await confirmBox(`Delete “${name}”?`, "", "Delete", "danger"))) break;
        delete App.rulesets[id];
        App.editId = Object.keys(App.rulesets)[0]; App.edit = E.clone(App.rulesets[App.editId]); App.dirty = false;
        renderSheets(); Store.deleteRuleset(id).catch(() => {}); toast(`Deleted “${name}”.`); break;
      }
    }
  }

  Object.assign(GGApp, { abandonCurrent, rematchHeld, renderHint, showCover, render, onBoardTap, onPointerDown, onPointerMove, onPointerUp,
    TRAIL, trail, onAction });
})();
