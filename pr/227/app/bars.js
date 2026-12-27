/* Flagfall Arena — board app (Brief 045): the top bar, the Options menu, the unit bar and the action bar. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, V, $, esc, UI, say, sideName, fmt, EPS, LIGHT, ic, toast, formatOf, App, iconKey, iconInline,
    tokenInline, teamColor } = GGApp;   // core.js
  const { isBot, brainOf, deployTeam } = GGApp;   // matches.js
  const { selOptions, spearStopper, isReachShot, targetsFor, enemyTapped, cantAttackNext, previewRoute } = GGApp;   // field.js
  const { spKey, spChoices, spPick, attackSheet } = GGApp;   // ride.js
  const { wide } = GGApp;   // sheets.js
  const { undoWhy, canUndo } = GGApp;   // overlay.js
  // ---------- Drawing: top bar (UI v2, Brief 009) ----------
  /** Title row (FLAGFALL: Arena + Options) over the scoreboard. Every number is read from the engine's state. */
  function renderTopbar() {
    const st = App.st, g = st.rs.game;
    const fl = { N: +fmt(E.flagShown(st, "N")), S: +fmt(E.flagShown(st, "S")) };   // the rope measures flag HP only, never the pool
    const total = fl.N + fl.S, pct = total ? (100 * fl.N) / total : 50;
    const active = st.phase === "play" ? st.toMove : st.phase === "deploy" ? deployTeam() : null;
    const op = (t) => (!active || active === t ? 1 : 0.55);
    const count = (t) => st.units.filter((u) => u.team === t).length;
    const alive = (t) => (st.phase === "deploy" ? count(t) : E.alive(st).filter((u) => u.team === t).length);
    // Brief 052 (Approved UI v13): on a phone, 9 units or more sit in two rows (upper ceil(n/2), lower floor(n/2)); each
    // side's block hugs its outer edge and its first row sits on the Command squares' line. Circles go hollow from the
    // right on both sides: the lower row first, then the upper (one row: the row's right end first, as before).
    const dots = (t) => {
      const n = count(t), a = alive(t), up = sbRows(n)[0];
      const c = (i) => `<span style="${i < a ? `background:${LIGHT[t]}` : `border:1px solid ${LIGHT[t]};opacity:.6`}"></span>`;
      const row = (from, to) => `<div class="sb-row">${Array.from({ length: to - from }, (_, k) => c(from + k)).join("")}</div>`;
      return `<div class="sb-dots sb-${t}${up < n && n % 2 ? " odd" : ""}" role="img" aria-label="${sideName(t)}: ${a} of ${n} units on the field">${row(0, up)}${up < n ? row(up, n) : ""}</div>`;
    };
    let centre;
    if (st.phase === "play") {
      const max = E.commandFor(st, st.toMove), n = Math.max(E.commandFor(st, st.toMove, "full"), max), left = st.cmd;   // Brief 035: the one Command reader
      centre = `<div class="squares${n > 14 ? " many" : ""}" role="img" aria-label="${fmt(left)} of ${fmt(max)} Command left">${Array.from({ length: n }, (_, i) => {
        const bg = i + 1 <= left + EPS ? "var(--card)" : i < left ? "linear-gradient(to right, var(--card) 50%, rgba(248,249,245,.25) 50%)" : i < max ? "rgba(248,249,245,.25)" : "transparent";
        return `<span style="background:${bg}${i >= max ? ";border:1px dashed rgba(248,249,245,.18)" : ""}"></span>`;
      }).join("")}</div>`;
    } else if (st.phase === "deploy") centre = `<div class="tb-phase">DEPLOY</div>`;
    else centre = App.lesson ? `<div class="tb-phase"></div>` : `<div class="tb-phase">FULL TIME</div>`;   // Brief 046: a lesson's knockout is no match result
    const end = (t) => {
      const num = `<span class="num" style="opacity:${op(t)}">${fl[t]}</span>`, f = ic("flag", 18, LIGHT[t], t === "S" ? ' style="transform:scaleX(-1)"' : "");
      return `<div class="tb-end" role="img" aria-label="${sideName(t)} flag HP ${fl[t]}">${t === "N" ? f + num : num + f}</div>`;
    };
    const who = (t) => `<span role="img" aria-label="${isBot(t) ? "Computer" : "Player"}" style="display:inline-flex">${ic(isBot(t) ? "bot" : "person", 15)}</span>`;
    $("topbar").innerHTML = `<div class="tb-title"><div class="tb-brand">FLAGFALL<span>: Arena</span></div>
        <button type="button" class="tb-options" id="optionsbtn" data-act="options" aria-label="Options" aria-haspopup="menu" aria-expanded="${App.ui.menu ? "true" : "false"}">${ic("menu", 22)}</button></div>
      <div class="tb-rule"></div>
      <div class="tb-board">
        <div class="tb-row">
          <div class="tb-name" style="color:${LIGHT.N};opacity:${op("N")}">${who("N")}<span>${esc(st.names.N)}</span></div>
          <div class="tb-turn num" role="img" aria-label="Turn ${st.turn} of ${E.turnLimit(st)}">${ic("hourglass", 13)}${st.turn}/${E.turnLimit(st)}</div>
          <div class="tb-name" style="color:${LIGHT.S};opacity:${op("S")};justify-content:flex-end"><span>${esc(st.names.S)}</span>${who("S")}</div></div>
        <div style="display:flex;align-items:center;gap:10px">${end("N")}
          <div style="flex:1"><div class="rope" role="img" aria-label="Flag HP balance: North ${fl.N}, South ${fl.S}" style="background:linear-gradient(to right, var(--north) 0%, var(--north) ${pct.toFixed(1)}%, var(--south) ${pct.toFixed(1)}%, var(--south) 100%)"><div class="knot" style="left:${pct.toFixed(1)}%"></div></div></div>
          ${end("S")}</div>
        <div class="tb-row tb-count">${dots("N")}${centre}${dots("S")}</div>
        ${active ? `<div class="underline" role="img" aria-label="${sideName(active)} to move" style="${active === "N" ? "left" : "right"}:0;background:${LIGHT[active]}"></div>` : ""}
      </div>`;
    fitDots();
    const mb = $("menubtn");   // Brief 025 §2: on a phone the same Options button sits on the field, top left
    if (mb) { if (!mb.innerHTML) mb.innerHTML = ic("menu", 20); mb.setAttribute("aria-expanded", App.ui.menu ? "true" : "false"); }
  }
  /** Brief 052: the scoreboard's circle rows for `n` units. Two rows from 9 up on a phone (under 900 px); one row on desktop. */
  function sbRows(n) {
    const phone = !(window.matchMedia && window.matchMedia("(min-width: 900px)").matches);
    return phone && n >= 9 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n];
  }
  /** Brief 052 §3: 6 px circles with a 3 px gap; if a side's longest row does not fit its column, the gap comes down first
   *  (to 1 px), then the circles (to 4 px). Called on every scoreboard draw and when the window changes size. */
  function fitDots() {
    for (const el of document.querySelectorAll("#topbar .sb-dots")) {
      const room = el.getBoundingClientRect().width, k = Math.max(...[...el.children].map((r) => r.children.length), 1);
      let d = 6, g = 3;
      while (g > 1 && d * k + g * (k - 1) > room + 0.01) g--;
      while (d > 4 && d * k + g * (k - 1) > room + 0.01) d--;
      el.style.setProperty("--d", d + "px"); el.style.setProperty("--g", g + "px");
    }
  }
  /** The Options button the player can see: on the field (phone) or in the title bar (desktop). */
  const optionsButton = () => [$("menubtn"), $("optionsbtn")].find((b) => b && b.offsetWidth) || $("optionsbtn");

  // ---------- Options menu (UI v2, Brief 009) ----------
  const shortBrain = (b) => String((b && b.name) || "").replace(/\s*\(.*\)\s*$/, "");
  function renderMenu() {
    const el = $("menu"), dim = $("menudim"), st = App.st, m = App.match;
    if (!App.ui.menu || App.view !== "play" || !st || !m) { el.hidden = true; dim.hidden = true; return; }
    const fm = formatOf(m.opts.format), bots = ["N", "S"].filter(isBot);
    const nm = (t) => (isBot(t) ? "Bot" : st.names[t]);
    const preset = (D.PRESETS || []).concat(D.CANDIDATES || []).some((p) => p.id === m.rs.id) || m.rs.id === D.DEFAULT_RULESET.id;
    const rsName = preset ? m.rs.id : m.rs.name;
    const brainNames = [...new Set(bots.map((t) => shortBrain(brainOf(t))))];
    const botPart = bots.length ? ` · ${bots.length > 1 ? "Bots" : "Bot"}: ${esc(brainNames.join(" vs "))}` : "";
    const ver = [V.game || "dev", V.build ? `Build ${V.build}` : null, V.preview ? `Preview of ${V.preview}` : null].filter(Boolean).join(" · ");
    const live = st.phase === "play" && !isBot(st.toMove);
    const going = GGApp.inProgress(m, st);   // Brief 064: Rematch, whenever a match is in progress (either side's turn), never in a lesson
    const item = (act, icon, label, cls) => `<button type="button" role="menuitem" class="mi${cls ? " " + cls : ""}" data-act="${act}">${ic(icon, 20)}<span>${esc(label)}</span></button>`;
    el.innerHTML = `<div class="mh"><div class="mh-text">
        <div class="mh-1">${esc(fm.label)} · ${esc(nm("N"))} vs ${esc(nm("S"))}</div>
        <div class="mh-2">Rule set ${esc(rsName)}${botPart}</div>
        ${m.opts.seed ? `<div class="mh-3">Seed ${esc(m.opts.seed)}</div>` : ""}
        ${ver ? `<div class="mh-3">${esc(ver)}${m.build && V.build && m.build !== V.build ? ` (started on Build ${esc(String(m.build))})` : ""}</div>` : ""}</div>
        <button type="button" class="iconbtn mh-close" data-act="menu-close" aria-label="Close options">${ic("close", 22)}</button></div>
      ${item("menu-match", "list", "Match log and record")}${item("menu-rules", "book", "Rules and unit data")}${item("menu-settings", "sliders", "Settings")}${item("menu-home", "home", "Home")}
      ${live || going ? `<div class="msep" role="separator"></div>` : ""}${going ? item("menu-rematch", "replay", "Rematch") : ""}${live ? item("menu-surrender", "lowflag", `${sideName(st.toMove)} surrenders`, "danger") : ""}`;
    el.hidden = false; dim.hidden = false;
    // Open over the Options button, so ✕ lands near where Options was (phone: the field's top left, Brief 025; desktop:
    // over the centred button in the title bar).
    const btn = optionsButton(), r = btn && lrect(btn);
    if (r && r.width && btn.id === "menubtn") { el.style.top = Math.max(4, r.top - 4) + "px"; el.style.left = Math.max(4, r.left - 4) + "px"; el.style.right = "auto"; }
    else if (r && r.width) { el.style.left = ""; el.style.top = Math.max(4, r.top - 4) + "px"; el.style.right = Math.max(4, window.innerWidth - r.right - 8) + "px"; }
  }
  /** An element's box in the screen's own (unturned) coordinates: in view 3 on South's turn the screen is turned 180°. */
  function lrect(el) {
    const r = el.getBoundingClientRect();
    if (!App.ui.rot) return r;
    const W = window.innerWidth, Hh = window.innerHeight;
    return { top: Hh - r.bottom, bottom: Hh - r.top, left: W - r.right, right: W - r.left, width: r.width, height: r.height };
  }
  function openMenu() { App.ui.menu = true; renderTopbar(); renderMenu(); const f = $("menu").querySelector("[role=menuitem]"); if (f) f.focus(); }
  function closeMenu(refocus) {
    if (!App.ui.menu) return;
    App.ui.menu = false; renderMenu(); renderTopbar();
    if (refocus !== false) { const b = optionsButton(); if (b) b.focus(); }
  }

  // ---------- Drawing: unit bar ----------
  /** Stamina squares: filled = left, hollow = spent. `cost` (a move being previewed) shows in blue. `kind` "white"
      draws them for the red Attack button: left after the attack white, the part this attack spends faint. */
  function stamSquares(u, now, cost, kind) {
    const st = App.st, max = Math.max(E.baseStamina(st, u), now), out = [];   // the card's base Stamina (Brief 013)
    for (let i = 0; i < Math.ceil(max - EPS); i++) {
      const full = i + 1 <= now + EPS, half = !full && i < now - EPS;
      const afterFull = i + 1 <= now - cost + EPS, afterHalf = !afterFull && i < now - cost - EPS;
      let cls = kind === "white" ? "sq w" : kind === "ink" ? "sq k" : "sq";   // "ink": on the gold Special buttons
      if (cost > 0 && (full || half)) cls += afterFull ? " on" : afterHalf ? (full ? " halfcost" : " half") : " cost";
      else if (full) cls += " on"; else if (half) cls += " half";
      out.push(`<span class="${cls}"></span>`);
    }
    return `<span class="sqs" role="img" aria-label="Stamina ${fmt(now)} of ${fmt(max)}${cost ? `, this ${kind === "white" ? "attack" : kind === "ink" ? "special" : "move"} costs ${fmt(cost)}` : ""}">${out.join("")}</span>`;
  }
  /** Hexes of movement the unit has left now: the furthest hex the engine lets it reach (its cap on the other side's turn). */
  function movesLeft(st, u) {
    if (st.phase !== "play" || u.team !== st.toMove) return E.capOf(st, u);
    if (u.done) return 0;
    return Object.entries(E.reachMap(st, u)).reduce((m, [h, x]) => (h === u.hex ? m : Math.max(m, x.steps)), 0);   // Brief 012-2: never its own hex
  }
  function hpLine(hp, max, team, w) {
    const pct = max ? Math.max(0, Math.min(100, (100 * hp) / max)) : 0;
    return `<div style="display:flex;align-items:center;gap:7px" role="img" aria-label="HP ${fmt(hp)} of ${fmt(max)}"><div class="hpbar" style="width:${w || 70}px"><i style="width:${pct.toFixed(0)}%;background:${teamColor(team)}"></i></div><span class="num" style="font:600 13px/1 var(--num)">${fmt(hp)}/${fmt(max)}</span></div>`;
  }
  /** What the bar says of a tapped enemy, whose next turn is shown (Brief 066: it may be a reload turn). */
  const nextWords = (st, u) => (cantAttackNext(st, u) ? "Can't attack next turn" : "Next turn");
  function renderUnitbar() {
    const st = App.st, ui = App.ui, el = $("unitbar");
    el.className = "";
    if (st.phase !== "deploy" && !wide()) { renderUnitbarPhone(); return; }
    if (st.phase === "deploy") {
      const t = deployTeam(), mine = st.units.filter((u) => u.team === t);
      el.innerHTML = `<div class="bench" role="group" aria-label="Units to place">${mine.map((u) => {
        const on = ui.deploySel === u.uid, placed = ui.placements[u.uid];
        return `<button type="button" class="${on ? "on" : ""}" data-act="deploy-pick" data-uid="${u.uid}" aria-pressed="${on}" style="${placed && !on ? "opacity:.45" : ""}">${on ? iconInline(iconKey(st.rs, u.card), "#fff", 16) : tokenInline(iconKey(st.rs, u.card), t, 20, u.fk)}${esc(u.id)}${placed ? ` <span class="num" style="font-weight:500">${placed}</span>` : ""}</button>`;
      }).join("")}</div>`;
      return;
    }
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    if (!sel || sel.hp <= 0) {
      let msg;
      if (st.phase === "over") msg = st.result.winner ? `${esc(st.names[st.result.winner])} wins · ${esc(say(st.result.how))}` : "Draw";
      else if (isBot(st.toMove)) msg = GGApp.botBarLine(st);
      else msg = `Tap one of your units`;
      el.innerHTML = `<div class="muted" style="display:flex;align-items:center;gap:8px;font:500 14px/1.3 var(--body)">${msg}</div>`;
      return;
    }
    const s = E.status(st, sel);
    const mine = st.phase === "play" && sel.team === st.toMove;
    const enemy = enemyTapped();
    const now = mine ? s.stamNow : s.stamNext;
    const o = selOptions(), rt = previewRoute();
    const cost = rt ? rt.cost : 0;
    const mv = movesLeft(st, sel);
    // The row under the HP bar (section 8): from → to and the route's events while a move is previewed; the Evade chip
    // in an Evade step; one line when the unit can't move; else nothing.
    const evChip = (n) => `<span class="rchip">${ic("evade", 14)}${n}</span>`;
    const evIcon = { mark: ic("mark", 14), spear: ic("setspear", 14) };
    let row = "";
    if (rt) {
      const chips = rt.events.map((e) => e.type === "spear" ? `<span class="rchip hurt">${evIcon.spear}${fmt(e.amount)}</span>` : e.type === "mark" ? `<span class="rchip">${evIcon.mark}</span>` : e.type === "pursuit" && !(e.amount > 0) ? pursuedChip(st, "rchip") : `<span class="rchip">+${fmt(e.amount)}</span>`);
      if (o && o.evading) chips.unshift(evChip(Object.values(o.moves).reduce((m, x) => Math.max(m, x.steps), 0)));
      row = `<span class="rfrom">${sel.hex}</span>${ic("arrow", 13)}<span class="rto">${ui.ghost}</span><span class="rchips">${chips.join("")}</span>`;
    } else if (o && o.evading) {
      row = `<span class="rchips">${evChip(Object.values(o.moves).reduce((m, x) => Math.max(m, x.steps), 0))}</span>`;
    } else if (o && o.special && o.special.state === "Warming up") row = `<span class="rline">Fires next turn · no attack or brace</span>`;   // Brief 026 §2
    else if (o && !sel.done && !Object.keys(o.moves).length) row = `<span class="rline">No movement available this turn</span>`;
    el.innerHTML = `${tokenInline(iconKey(st.rs, sel.card), sel.team, 30, sel.fk)}
      <div class="ub-left">
        <div class="ub-name">${esc(UI.unitName(st, sel))}</div>
        ${hpLine(s.hp, s.maxHp, sel.team, 110)}
        <div class="ub-route${rt ? " on" : ""}">${row}</div>
      </div>
      <div class="ub-right">
        <div style="display:flex;align-items:center;gap:10px">
          ${enemy ? `<span class="ub-stat muted${cantAttackNext(st, sel) ? " two" : ""}">${nextWords(st, sel)}</span>` : `<span class="ub-stat" role="img" aria-label="At ${sel.hex}">${ic("hex", 14, "var(--muted)")}${sel.hex}</span>`}
          <span class="ub-stat" role="img" aria-label="Can move ${mv} hex${mv === 1 ? "" : "es"}">→ ${mv}</span></div>
        ${stamSquares(sel, now, cost)}
      </div>
      <button type="button" class="ub-info" data-act="info" aria-label="Unit information">${ic("info", 24)}</button>`;
  }

  /** Brief 069 (v3.18): Pursuit on a previewed move deals no damage, so its chip shows the Stamina it takes, in the unit
      card's own words ("Pursued −1"). */
  const pursuedChip = (st, cls) => { const n = fmt(st.rs.game.pursuitStamina || 0); return `<span class="${cls} hurt" role="img" aria-label="Pursued: ${n} Stamina down next turn">Pursued −${n}</span>`; };

  /** The phone's unit bar (Brief 025 §3, §5, §7): 63 px in every play state. Row 1: token, full name, (i), then the
      route's chips (or a note) right-aligned toward the HP bar's end; hex and moves (or the previewed route) on the right.
      Row 2: the HP bar across the left column; HP and Stamina on the right. Every value from the engine, as before. */
  function renderUnitbarPhone() {
    const st = App.st, ui = App.ui, el = $("unitbar");
    el.className = "ub5";
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    if (!sel || sel.hp <= 0) {
      let msg;
      if (st.phase === "over") msg = st.result.winner ? `${esc(st.names[st.result.winner])} wins · ${esc(say(st.result.how))}` : "Draw";
      else if (isBot(st.toMove)) msg = GGApp.botBarLine(st);
      else msg = `Tap a unit`;
      el.innerHTML = `<div class="ub-empty">${msg}</div>`;
      return;
    }
    const s = E.status(st, sel);
    const mine = st.phase === "play" && sel.team === st.toMove;
    const enemy = enemyTapped();
    const now = mine ? s.stamNow : s.stamNext;
    const o = selOptions(), rt = previewRoute();
    const cost = rt ? rt.cost : 0;
    const mv = movesLeft(st, sel);
    const warm = !!(mine && o && o.special && o.special.state === "Warming up");   // Brief 026 §2: warming up this turn
    // Chips in walking order, filling from the right; the Evade chip first in an Evade step.
    const evChip = (n) => `<span class="uchip">${ic("evade", 12, "#fff", "", 2.4)}${n}</span>`;
    const evHexes = () => Object.values(o.moves).reduce((m, x) => Math.max(m, x.steps), 0);
    const chips = [];
    if (o && o.evading) chips.push(evChip(evHexes()));
    if (rt) for (const e of rt.events) chips.push(e.type === "pursuit" && !(e.amount > 0) ? pursuedChip(st, "uchip") : e.type === "pursuit" ? `<span class="uchip hurt">Pursued −${fmt(e.amount)}</span>` : e.type === "spear" ? `<span class="uchip hurt">${ic("setspear", 12, "#fff", "", 2.4)}${fmt(e.amount)}</span>` : e.type === "mark" ? `<span class="uchip">${ic("mark", 12, "#fff", "", 2.4)}</span>` : `<span class="uchip">+${fmt(e.amount)}</span>`);
    let note = "";
    if (warm && !rt) note = "Fires next turn · no attack or brace";
    else if (!rt && o && !o.evading && !sel.done && !Object.keys(o.moves).length) note = "No movement available this turn";
    const after = note ? `<span class="ub-note">${esc(note)}</span>` : `<span class="ub-chips">${chips.join("")}</span>`;
    // While a note shows (warm-up, can't move), it takes all of row 1: no hex and moves (review of #47, fix 1).
    let side;
    if (note) side = null;
    else if (rt) side = `<span class="rfrom">${sel.hex}</span>${ic("arrow", 13)}<span class="rto">${ui.ghost}</span>`;
    else side = `${enemy ? `<span class="muted">${nextWords(st, sel)}</span>` : `<span role="img" aria-label="At ${sel.hex}" style="display:inline-flex;align-items:center;gap:4px">${ic("hex", 14, "var(--muted)")}${sel.hex}</span>`}
        <span role="img" aria-label="Can move ${mv} hex${mv === 1 ? "" : "es"}">→ ${mv}</span>`;
    const pct = s.maxHp ? Math.max(0, Math.min(100, (100 * s.hp) / s.maxHp)) : 0;
    el.innerHTML = `<button type="button" class="ub-handle" data-act="key-open" aria-controls="fieldkey" aria-label="Show the key"><span></span></button>
      <div class="ub-grid">
        <div class="ub-r1${side === null ? " wide" : ""}"><button type="button" class="ub-id" data-act="info" aria-label="Unit information">${tokenInline(iconKey(st.rs, sel.card), sel.team, 24, sel.fk)}<span class="ub-name">${esc(UI.unitName(st, sel))}</span>${ic("info", 16, "var(--muted)")}</button>${after}</div>
        ${side === null ? "" : `<div class="ub-side">${side}</div>`}
        <div class="ub-hp" role="img" aria-label="HP ${fmt(s.hp)} of ${fmt(s.maxHp)}"><i style="width:${pct.toFixed(0)}%;background:${teamColor(sel.team)}"></i></div>
        <div class="ub-r2"><span class="num">${fmt(s.hp)}/${fmt(s.maxHp)}</span>${stamSquares(sel, now, cost)}</div>
      </div>`;
    fitChips(el);
    const nt = el.querySelector(".ub-note");   // a note never clips: two lines if one won't fit (review of #47, fix 1)
    if (nt && nt.scrollWidth > nt.clientWidth + 0.5) nt.classList.add("two");
  }
  /** §3: chips never cover the name or the (i). If they would not fit, they stop 8 px short of the (i) and the rest
      show as a last chip "+N". */
  function fitChips(el) {
    const box = el.querySelector(".ub-chips");
    if (!box || !box.children.length || box.scrollWidth <= box.clientWidth + 0.5) return;
    const all = [...box.children];
    let hidden = 0;
    const more = document.createElement("span"); more.className = "uchip"; box.appendChild(more);
    while (hidden < all.length && box.scrollWidth > box.clientWidth + 0.5) { all[all.length - 1 - hidden].remove(); hidden++; more.textContent = "+" + hidden; }
    App.ui.chipOverflow = (App.ui.chipOverflow || 0) + 1;
  }

  // ---------- Drawing: action bar ----------
  const PICK = "Pick one of your own units";
  /* Brief 026 §5: how the board words the engine's reasons. First built for the special (warmupBlock / fireBlock); since
     F026-2 every greyed-out button's reason (Attack, Reach, Brace, End unit) and the Evade hint go through it too.
     Display only: the engine's reason decides which line shows. `engine` is the engine's own text (with <id> for a unit
     code), so a test can check every one still exists in engine.js; a reason not listed shows in the engine's own words,
     with any unit code swapped for the unit's name (named()). No unit codes. */
  const SP_WORDS = [
    { engine: "Used", show: (r, c) => `${c.name} used · once a match` },
    { engine: "Braced this turn", show: () => "Braced this turn · warm up next turn" },
    { engine: "No target in reach", show: (r, c) => (c.moves ? "No targets available · move" : "No targets available") },
    { engine: "<id> has ended its turn", show: () => "Ended its turn" },
    { engine: "<id> attacked this turn and may only evade or end", show: () => "Attacked this turn · may only evade or end its turn" },
    { engine: "<id> is reloading this turn", show: () => "Reloading this turn" },
    { engine: "Not enough Stamina", show: () => "Not enough Stamina" },
    { engine: "Not enough Command", show: () => "Not enough Command" },
    { engine: "Fire it next turn", show: () => "Fires next turn" },
    { engine: "No free hex further from <id>", show: () => "No free hex further from the unit it attacked" },
  ];
  const spRe = (e) => new RegExp("^" + e.split("<id>").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\S+") + "$");
  /** A sentence with every unit code (a whole word that is a unit's id) swapped for its name; the side to move first. */
  function named(st, s) {
    if (!s || !st || !st.units) return s;
    return s.replace(/\b[A-Z]{2,3}\d*\b/g, (id) => { const u = st.units.find((x) => x.id === id && x.team === st.toMove) || st.units.find((x) => x.id === id); return u ? UI.unitName(st, u) : id; });
  }
  /** The engine's reason `r` as the screen words it. `c`: { name: the special's name, moves: hexes the unit can still move }. */
  function spWords(r, c) {
    if (!r) return r;
    for (const w of SP_WORDS) if (w.engine.includes("<id>") ? spRe(w.engine).test(r) : r === w.engine) return w.show(r, c || {});
    return named(App.st, r);
  }
  /** The big button's second line for a blocked special: the worded reason up to its first " · " (No targets for no target). */
  const spShort = (r, c) => (r === "No target in reach" ? "No targets" : spWords(r, c).split(" · ")[0]);
  /** Brief 026: a reason in the dark pill over the field (phone); desktop shows it where a greyed-out button's reason goes. */
  function reasonPill(msg) {
    if (!msg) return;
    msg = named(App.st, msg);   // Brief 012-2 (F5): an engine reason (a ride refusal) never shows a unit code
    if (wide()) { toast(msg); return; }
    App.ui.pill = msg; GGApp.renderHint();
    clearTimeout(reasonPill._t); reasonPill._t = setTimeout(() => { App.ui.pill = null; GGApp.renderHint(); }, 3000);
  }
  /** The action panel; in a lesson, untaught actions are then dimmed and inert (Brief 046, display only). */
  function renderActions() { drawActions(); if (App.lesson) GGApp.lessonDim($("actions")); }
  function drawActions() {
    const st = App.st, ui = App.ui, el = $("actions");
    // A greyed-out button stays tappable when it has a reason: the tap shows why (Brief 005). Reasons come from the engine.
    const b = (act, icon, label, opt) => `<button type="button" class="act${opt.cls ? " " + opt.cls : ""}" data-act="${act}" ${opt.dis ? (opt.why ? `aria-disabled="true" data-why="${esc(opt.why)}" title="${esc(opt.why)}"${opt.pill ? ' data-pill="1"' : ""}` : "disabled") : ""} ${opt.pressed !== undefined ? `aria-pressed="${opt.pressed}"` : ""}${opt.aria ? ` aria-label="${esc(opt.aria)}"` : ""}${opt.flex ? ` style="flex:${opt.flex} 1 0"` : ""}>${opt.dot ? `<i class="dot ${opt.dot}"></i>` : ""}${ic(icon, 22)}<span>${label}</span></button>`;
    if (st.phase === "deploy") {
      const t = deployTeam(), mine = st.units.filter((u) => u.team === t);
      const placed = mine.filter((u) => ui.placements[u.uid]).length;
      const sel = ui.deploySel && ui.placements[ui.deploySel];
      el.innerHTML = `<div class="arow"><span class="alabel">DEPLOY</span>${b("deploy-takeback", "undo", "Take back", { dis: !sel })}${b("deploy-fill", "fill", "Fill rest", { dis: placed === mine.length })}${b("deploy-done", "endturn", "Ready", { cls: "primary", dis: placed !== mine.length })}</div>`;
      return;
    }
    const human = st.phase === "play" && !isBot(st.toMove);
    const o = selOptions(), sel = o && E.unitByUid(st, ui.sel), enemy = enemyTapped();
    const turnRow = `<div class="arow"><span class="alabel">TURN</span>
        ${b("undo", "undo", "Undo", { dis: !canUndo(), why: human ? undoWhy() : null })}
        ${b("done", "endunit", "End unit", { dis: !(o && sel && !sel.done), why: enemy ? PICK : ui.sel && st.phase === "play" ? spWords(E.blockReasons(st, ui.sel).done) : human ? PICK : null })}
        ${st.phase === "play" && isBot(st.toMove) ? b("skip", "skip", "Skip", { cls: "primary", aria: "Skip to the end of the bot's turn" }) : b("end", "endturn", ui.confirmEnd ? "Confirm" : "End turn", { dis: !human, cls: ui.confirmEnd ? "confirm" : "primary" })}</div>`;
    // Confirms (section 7) take the three attack slots; Cancel takes Brace's slot.
    const cancel = `<button type="button" class="act" data-act="sheet-close" style="flex:1 1 0">${ic("close", 22)}<span>Cancel</span></button>`;
    const go = (act, cls, icon, label, cost, u, sq, target) => `<div class="arow"><span class="alabel">UNIT</span>
          <button type="button" class="act go${cls}" data-act="${act}" data-uid="${u.uid}"${target ? ` data-target="${target}"` : ""} style="flex:3 1 0">${ic(icon, 22)}
            <span class="go-text"><span class="go-1">${label}</span><span class="go-2">−${fmt(cost)} Stamina ${stamSquares(u, u.stam, cost, sq)}</span></span></button>${cancel}</div>`;
    const rt = previewRoute();
    if (rt && sel) { el.innerHTML = go("move-confirm", " blue", "move", "Move", rt.cost, sel, "white") + turnRow; return; }
    const sh = ui.sheet;
    if (sh && sh.kind === "attack" && o && o.attacks.some((x) => x.target === sh.target)) {
      const u = E.unitByUid(st, ui.sel), t = E.unitByUid(st, sh.target), reach = isReachShot(st, u, t);
      el.innerHTML = go("attack-confirm", "", reach ? "spear" : "sword", reach ? "Reach" : "Attack", st.rs.game.attackCost, u, "white", t.uid) + turnRow;
      return;
    }
    // Brief 026 §3: tapping a Charged special opens the special row: the special big in Attack's slot, Warm up in the
    // special's slot, Cancel in Brace's. It stays open after a warm-up from it ("Warming up instead").
    if (ui.spRow && o && o.special && (o.special.state === "Charged" || o.special.state === "Warming up")) {
      el.innerHTML = specialRow(st, o, E.unitByUid(st, ui.sel), b, cancel) + turnRow;
      return;
    }
    // Phone (Brief 025 §6.6): the flag pull's sheet leaves its buttons to the panel, as an attack does.
    if (sh && sh.kind === "pull" && o && o.pull && !wide()) {
      el.innerHTML = go("pull-confirm", "", "flag", "Pull", st.rs.game.attackCost, E.unitByUid(st, ui.sel), "white") + turnRow;
      return;
    }
    const nAtt = o ? targetsFor(o, "attack").length : 0, nReach = o ? targetsFor(o, "reach").length : 0;
    let why = enemy ? null : ui.sel && st.phase === "play" ? E.blockReasons(st, ui.sel) : null;
    { const stop = why && !nAtt && sel && spearStopper(st, sel);   // Brief 012-2 (F4): a spear-stopped rider's Attack says why
      if (stop && !why.attack) why = Object.assign({}, why, { attack: `${sel.id} was stopped by ${stop.id}'s set spear: it may attack only ${stop.id} this turn` }); }
    const pick = human || enemy ? PICK : null;
    const su = ui.sel && E.unitByUid(st, ui.sel), ss = su && su.hp > 0 ? E.status(st, su) : null;
    const hasReach = su && su.hp > 0 && E.card(st, su).trait === "reach";
    const reloading = !!(ss && ss.reloading && su.team === st.toMove);
    const W = (r) => (enemy ? PICK : spWords(r));   // F026-2: Attack, Reach and Brace word their reasons as the special does
    // Order (section 7): Attack, Reach (Anti-Cavalry only), Special, Brace: attack, attack, attack, defend.
    el.innerHTML = `<div class="arow"><span class="alabel">UNIT</span>
        ${b("arm-attack", "attack", "Attack", { dis: !nAtt, why: W(why ? why.attack : pick), cls: (ui.armed === "attack" ? "on" : "") + (reloading ? " reloading" : ""), pressed: ui.armed === "attack", dot: reloading ? "red" : "", aria: reloading ? "Attack, reloading" : "", flex: hasReach ? 1 : 2 })}
        ${hasReach ? b("arm-reach", "reach", "Reach", { dis: !nReach, why: W(why ? why.reach : pick), cls: ui.armed === "reach" ? "on" : "", pressed: ui.armed === "reach" }) : ""}
        ${specialButton(st, su, enemy ? null : o, why, pick, b, enemy)}
        ${b("brace", "brace", "Brace", { dis: !(o && o.brace), why: W(why ? why.brace : pick), cls: ss && ss.braced ? "brace-on" : ss && ss.bracedLast ? "brace-last" : "", aria: ss && ss.braced ? "Brace, braced" : ss && ss.bracedLast ? "Brace, braced last turn" : "" })}</div>${turnRow}`;
  }
  /** The Special button (Brief 011; Brief 026 §1): the unit's special by name in one of five looks, no state bar and no
      cost. Unused (white), Warming up (dashed gold on yellow-grey), Charged (gold), Used (grey), Can't warm up this turn
      (yellow-grey, no gold). Every look except a live one can be tapped for its reason. Older rule sets keep the greyed-out
      "Special" button. Every reason comes from the engine (warmupBlock, fireBlock, blockReasons). */
  function specialButton(st, su, o, why, pick, b, enemy) {
    const ss = su && su.hp > 0 ? E.status(st, su) : null;
    if (!ss || !ss.special) return b("special", "special", "Special", { dis: true, why: why ? why.special : pick || "No special actions in this rule set yet" });
    const name = E.specialName(E.specialOf(st, su)), mine = st.phase === "play" && su.team === st.toMove;
    const sp = o && o.special, ctx = { name, moves: movesLeft(st, su) };
    const look = { Unused: "", "Warming up": "sp-warm", Charged: "sp-charged", Used: "sp-used" }[ss.special];
    const aria = `${name}, ${ss.special.toLowerCase()}`;
    if (enemy || !mine) return b("special", "special", name, { dis: true, why: enemy ? PICK : (why && spWords(why.special, ctx)) || pick || PICK, cls: look, aria, pill: !enemy && !!why });
    // Its own unit on its turn. A unit that has ended its turn (or may only evade) has no options, only a reason.
    const reason = spWords((why && why.special) || (sp ? null : "No special actions now"), ctx);
    if (ss.special === "Used") return b("special", "special", name, { dis: true, why: spWords("Used", ctx), cls: "sp-used", aria, pill: true });
    if (ss.special === "Warming up") return b("special", "special", name, { dis: true, why: spWords("Fire it next turn", ctx), cls: "sp-warm", aria, pill: true });
    if (ss.special === "Charged") return sp ? b("special", "special", name, { cls: "sp-charged" + (App.ui.spRow ? " on" : ""), pressed: !!App.ui.spRow, aria })
      : b("special", "special", name, { dis: true, why: reason, cls: "sp-charged", aria, pill: true });
    // Unused: one tap warms up (§2); when the engine forbids it, the Can't-warm-up look and its reason.
    if (sp && sp.warmup) return b("special", "special", name, { aria });
    return b("special", "special", name, { dis: true, why: sp ? spWords(E.warmupBlock(st, su), ctx) : reason, cls: "sp-blocked", aria: `${name}, can't warm up this turn`, pill: true });
  }
  /** Brief 026 §3–4: the special row. Big gold special (flex 2), Warm up, Cancel. Its second line: "N targets", the
      Stamina it costs once the next tap fires, "No targets" or the engine's reason, or "Warming up instead". */
  function specialRow(st, o, u, b, cancel) {
    const ui = App.ui, sp = o.special, name = sp.name, ctx = { name, moves: movesLeft(st, u) };
    const bolt = ic("special", 22);
    const big = (act, cls, line2, attrs) => `<button type="button" class="act go spbig${cls}" data-act="${act}" data-uid="${u.uid}" style="flex:2 1 0"${attrs || ""}>${bolt}<span class="go-text"><span class="go-1">${esc(name)}</span><span class="go-2">${line2}</span></span></button>`;
    let first;
    if (sp.state === "Warming up") first = big("sp-big", " warmed", "Warming up instead", ` aria-disabled="true" aria-label="${esc(name)}: warming up instead"`);
    else {
      const chosen = ui.sheet && ui.sheet.kind === "special" && (spPick(st, u, o, ui.sheet.target) || spChoices(o).find((x) => spKey(x) === ui.sheet.target));   // Brief 041: hex centres too
      // Brief 012-2: a ride (Charge, Breakaway) costs its route as well as the strike: the chosen ride's own cost.
      const cost = st.rs.game.attackCost + (chosen && (chosen.kind === "charge" || chosen.kind === "breakaway") ? chosen.cost || 0 : 0);
      if (chosen) first = big("special-confirm", "", `−${fmt(cost)} Stamina ${stamSquares(u, u.stam, cost, "ink")}`, ` data-target="${esc(spKey(chosen))}"`);
      else if (sp.targets.length) first = big("sp-big", ui.armed === "special" ? " on" : "", sp.targets.length === 1 ? "1 target" : `${sp.targets.length} targets`);
      else { const r = E.fireBlock(st, u); first = big("sp-big", " blocked", esc(spShort(r, ctx)), ` data-why="${esc(spWords(r, ctx))}"`); }
    }
    let warm;
    if (sp.state === "Warming up") warm = b("sp-warm", "special", "Warm up", { dis: true, why: spWords("Fire it next turn", ctx), cls: "sp-warm", pill: true, aria: "Warm up, warming up" });
    else if (sp.warmup) warm = b("sp-warm", "special", "Warm up", {});
    else warm = b("sp-warm", "special", "Warm up", { dis: true, why: spWords(E.warmupBlock(st, u), ctx), cls: "sp-blocked", pill: true, aria: "Warm up, can't warm up this turn" });
    return `<div class="arow"><span class="alabel">UNIT</span>${first}${warm}${cancel}</div>`;
  }

  /** A special's preview on `target` (the key behaves as the attack preview's). */
  function specialSheet(target) { const sh = attackSheet(target); sh.kind = "special"; return sh; }

  Object.assign(GGApp, { renderTopbar, fitDots, shortBrain, renderMenu, openMenu, closeMenu, stamSquares, hpLine,
    renderUnitbar, PICK, SP_WORDS, named, spWords, reasonPill, renderActions, specialSheet });
})();
