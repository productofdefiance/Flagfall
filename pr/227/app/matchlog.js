/* Flagfall Arena — board app (Brief 045): the match log. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, $, esc, FXD, UI, sideName, fmt, LIGHT, P, ic, Store, formatOf, App, iconKey, iconShape, teamColor } = GGApp;   // core.js
  const { isBot, brainOf } = GGApp;   // matches.js
  const { svgOff, updateEdges } = GGApp;   // field.js
  const { wide } = GGApp;   // sheets.js
  const { viewBox, curK, boardAt } = GGApp;   // zoom.js
  const { shortBrain } = GGApp;   // bars.js
  // ---------- The match log (Brief 018 §10, Approved UI v4) ----------
  /* Built from the engine's display-only facts (st.events): newest turn at the top, each turn's actions in play order.
     It shows only what has happened, so it is the same for every game type. Numbers are the board's half points; a
     holder's HP and the flag's share are the display split of the pool (the engine records them that way). */
  const LG = { ink: "#1f2421", muted: "#5f6762", red: "#c62828", flag: "#b07a33", gold: "#d9a514", brace: "#2e3338", light: "#f8f9f5" };
  P.holder = '<path d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5z" stroke-width="2"/><path d="M10 16.5V8h5.5l-1.3 2 1.3 2H10"/>';
  P.hexes = '<path d="M12 3.5 19.4 7.75v8.5L12 20.5 4.6 16.25v-8.5z"/>';
  P.parryX = '<path d="M5 4l11 11"/><path d="M19 4 8 15"/><path d="M13.5 16.5l3 3"/><path d="M10.5 16.5l-3 3"/><path d="M16 19.5l3-3"/><path d="M8 19.5l-3-3"/>';
  P.out = '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>';
  const icA = (name, size, color, label) => ic(name, size, color, label ? ` role="img" aria-label="${esc(label)}" aria-hidden="false"` : "");
  /** A unit's 30 px slot: the 22 px team disc with its white icon, and its ring (braced, warming up, firing). */
  function logToken(st, x, opt) {
    opt = opt || {};
    const size = opt.size || 30, c = size / 2, r = size === 30 ? 11 : 10 * size / 20 * 0.95;
    let rings = "";
    if (opt.braced) rings += `<circle cx="${c}" cy="${c}" r="${size === 30 ? 13.4 : c - 1.4}" fill="none" stroke="#fff" stroke-width="3.6"/><circle cx="${c}" cy="${c}" r="${size === 30 ? 13.4 : c - 1.4}" fill="none" stroke="${LG.brace}" stroke-width="2.2"/>`;
    if (opt.ring === "warm") rings += `<circle cx="${c}" cy="${c}" r="13.4" fill="none" stroke="${LG.gold}" stroke-width="2" stroke-dasharray="3 2.4"/>`;
    if (opt.ring === "fire") rings += `<circle cx="${c}" cy="${c}" r="13.2" fill="none" stroke="${LG.gold}" stroke-width="3"/>`;
    return `<svg class="lg-tok" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(UI.unitName(st, E.unitByUid(st, x.uid) || x))}">${rings}<circle cx="${c}" cy="${c}" r="${r}" fill="${teamColor(x.team)}" ${x.fk ? `stroke="var(--keeper)" stroke-width="1.6"` : ""}/>${iconShape(iconKey(st.rs, x.card), c, c, r * 0.36, "#fff", 1.4)}</svg>`;
  }
  const holderMark = () => icA("holder", 16, LG.flag, "on the flag");
  const hp2 = (a, b) => (b <= 0 ? `${fmt(a)} <span class="lg-ar">→</span> <b class="lg-out">OUT</b>` : a === b ? fmt(b) : `${fmt(a)} <span class="lg-ar">→</span> ${fmt(b)}`);
  const rollTxt = (p) => (!p ? "" : `<span style="color:${p > 0 ? LG.ink : LG.muted}">${p > 0 ? "+" : "−"}${Math.abs(p)}%</span>`);
  function logRow(st, e, open) {
    const u = e.unit, side = u.team, foe = E.foeOf(side), a = e.action === "warmup" ? "special" : e.action;
    const fight = a === "attack" || a === "pull" || (a === "special" && !e.warm);
    const t0 = e.targets && e.targets[0];
    const ring = a === "special" && !e.warm ? "fire" : e.warm || u.sp === "warm" ? "warm" : null;
    const unitCell = `<span class="lg-u">${logToken(st, u, { braced: u.braced, ring })}<span class="lg-hex">${esc(u.from || "")}</span>${u.holder ? holderMark() : ""}</span>`;
    let icon, target = "", result = "", l2 = ["", "", "", ""], l3 = [], extra = "";
    const removed = t0 && t0.removed;
    if (a === "move" || a === "swap") {
      icon = e.evading ? icA("evade", 18, LG.muted, "Evade") : icA("move", 18, LG.muted, a === "swap" ? "Swap" : "Move");
      if (a === "swap" && t0) target = `<span class="lg-u">${logToken(st, t0, { braced: t0.braced })}<span class="lg-hex">${esc(t0.from)}</span></span>`;
      else target = `<span class="lg-u"><span class="lg-slot"></span><span class="lg-hex">${esc(e.end || u.to)}</span>${e.mark ? icA("mark", 15, LG.ink, "stopped by a Mark") : ""}</span>`;
      result = `<span class="lg-mv" role="img" aria-label="${e.steps} hex${e.steps === 1 ? "" : "es"} moved">${ic("hexes", 15, LG.muted)}<b>${e.steps}</b></span>`;
      const sp = (e.spear || []).find((x) => x.uid === u.uid);
      if (sp) {
        l2[0] = `<span class="lg-in">${hp2(u.hpBefore, u.hpAfter)}</span>`;
        l2[2] = `<span class="lg-in lg-sp">${icA("setspear", 13, LG.red, "set spear")}<b style="color:${LG.red}">−${fmt(sp.amount)}</b> <span class="lg-mu">from</span> ${logToken(st, sp.by, { size: 20, braced: true })}<span class="lg-hex">${esc(sp.byHex)}</span></span>`;
      }
    } else if (a === "brace") {
      icon = icA("brace", 18, LG.brace, "Brace");
    } else if (a === "special" && e.warm) {
      icon = icA("special", 18, LG.gold, "Warm-up");
      target = `<span class="lg-spn">${esc(e.special)}</span>`;
    } else if (a === "pull") {
      icon = icA("flag", 18, LG.flag, "Pull");
      target = `<span class="lg-fp" role="img" aria-label="the ${sideName(foe)} flag">${ic("flag", 14, "#fff")}</span>`;
      result = `<b class="lg-dmg" style="color:${LG.flag}">−${fmt(FXD.capTo(e.dmg, e.flag[foe][0]))}</b>`;
      l2[0] = `<span class="lg-in">${fmt(u.hpAfter)}</span>`;
      l2[1] = `<span class="lg-str" role="img" aria-label="Strength ${e.str}">${ic("maul", 12, LG.ink)}${fmt(e.str)}</span>`;
      l2[2] = `<span style="color:${LG.flag}">${hp2(e.flag[foe][0], e.flag[foe][1])}</span>`;
      l2[3] = rollTxt(e.roll);
    } else {   // attack, Reach, special
      const reach = a === "attack" && e.reach;
      icon = a === "special" ? icA("special", 18, LG.gold, e.special) : icA(reach ? "spear" : "attack", 18, removed ? LG.red : LG.ink, reach ? "Reach" : "Attack");
      const tcell = (t) => `<span class="lg-u">${logToken(st, t, { braced: t.braced })}<span class="lg-hex">${esc(t.from)}</span>${t.holder ? holderMark() : ""}</span>`;
      const tHp = (t) => `<span class="lg-in">${hp2(t.hpBefore, t.hpAfter)}${t.holder ? ` <span class="lg-fl" style="color:${LG.flag}">${ic("flag", 13, LG.flag)}${hp2(e.flag[t.team][0], e.flag[t.team][1])}</span>` : ""}</span>`;
      target = t0 ? tcell(t0) : "";
      result = t0 ? `<b class="lg-dmg${t0.removed ? " k" : ""}">−${fmt(FXD.capTo(t0.dmg, FXD.leftOf(e, t0)))}</b>` : "";
      const atHex = a === "special" && e.centre && !(e.targets || []).some((x) => x.from === e.centre) ? ` · ${e.centre}` : "";   // Brief 041: a hex centre
      l2[0] = a === "special" ? `<span class="lg-in lg-spn s">${esc(e.special + atHex)}</span>` : `<span class="lg-in">${u.hpAfter < u.hpBefore ? hp2(u.hpBefore, u.hpAfter) : fmt(u.hpAfter)}</span>`;
      l2[1] = `<span class="lg-str" role="img" aria-label="Strength ${e.str}">${ic("maul", 12, LG.ink)}${fmt(e.str)}</span>`;
      l2[2] = t0 ? tHp(t0) : "";
      l2[3] = a === "special" ? (t0 ? `<span class="lg-mult">${ic("special", 12, LG.gold)}${fmt(t0.mult)}×</span>` : "") : rollTxt(e.roll);
      if (a === "special") for (const t of e.targets.slice(1)) {
        extra += `<span class="lg-l2 lg-x"><span></span><span></span><span>${tcell(t)}</span><span></span><span class="lg-r"><b class="lg-dmg${t.removed ? " k" : ""}">−${fmt(FXD.capTo(t.dmg, FXD.leftOf(e, t)))}</b></span></span>
          <span class="lg-l2"><span></span><span></span><span>${tHp(t)}</span><span></span><span class="lg-r"><span class="lg-mult">${ic("special", 12, LG.gold)}${fmt(t.mult)}×</span></span></span>`;
      }
      if (e.parry && !e.parry.fort) l3.push(`<span class="lg-it">${icA("parryX", 13, LG.red, "Parry")}<b style="color:${LG.red}">−${fmt(e.parry.amount)}</b></span>`);
      if (e.quickDraw && !e.quickDraw.fort) l3.push(`<span class="lg-it">${icA("parryX", 13, LG.red, "Quick Draw")}<b style="color:${LG.red}">−${fmt(e.quickDraw.amount)}</b></span>`);   // Brief 069
      if (e.take) l3.push(`<span class="lg-it">${icA("move", 13, LG.ink, "takes the hex")}${esc(e.take)}</span>`);
      const sp = (e.spear || []).find((x) => x.uid === u.uid);
      if (sp) l3.push(`<span class="lg-it">${icA("setspear", 13, LG.red, "set spear")}<b style="color:${LG.red}">−${fmt(sp.amount)}</b> <span class="lg-mu">from</span> ${esc(sp.byHex)}</span>`);
    }
    // Brief 069 (v3.18): Pursuit without damage: the Stamina it takes (older rule sets: as before, no line)
    for (const pu of e.pursuit || []) if (pu.uid === u.uid && !(pu.amount > 0)) l3.push(`<span class="lg-it">${icA("pursuit", 13, LG.red, "Pursued")}<b style="color:${LG.red}">−${fmt(st.rs.game.pursuitStamina || 0)}</b> <span class="lg-mu">Stamina next turn</span></span>`);
    const stam = `<span class="lg-st" role="img" aria-label="${fmt(u.stamina)} Stamina"><i></i>${fmt(u.stamina)}</span>`;
    const hasL2 = l2.some(Boolean);
    let box = "";
    if (fight && open) {
      const math = (parts, value) => `${esc(parts.join(" · "))} = <b>${fmt(value)}</b>`;
      box = `<span class="lg-box">${a === "special" ? (e.hits || []).map((h) => math(h.parts, h.value)).join("<br>") : math(e.parts || [], e.value)}</span>`;
    }
    return `<button type="button" class="lg-row ${side === "N" ? "n" : "s"}${open ? " open" : ""}" data-act="logrow" data-i="${e.i}"${fight ? ` aria-expanded="${open ? "true" : "false"}"` : ""} style="--sc:${LIGHT[side]}">
      <span class="lg-main">${unitCell}<span class="lg-ic">${icon}</span><span>${target}</span><span>${stam}</span><span class="lg-r">${result}</span></span>
      ${hasL2 ? `<span class="lg-l2"><span>${l2[0]}</span><span class="lg-c">${l2[1]}</span><span>${l2[2]}</span><span></span><span class="lg-r">${l2[3]}</span></span>` : ""}
      ${extra}${l3.length ? `<span class="lg-l3">${l3.join("")}</span>` : ""}${box}</button>`;
  }
  /** One divider per side-turn; South's mirrored. Kinds can be added later (overtime, §10.9). */
  function logDivider(st, g) {
    const side = g.team, foe = E.foeOf(side);
    const used = g.rows.reduce((s, e) => s + (e.command || 0), 0);
    let killed = 0, lost = 0;
    for (const e of g.rows) {
      for (const t of e.targets || []) if (t.removed && t.team !== side) killed++;
      if (e.unit && e.unit.removed) lost++;
      for (const sp of e.spear || []) if (sp.victim && sp.victim.removed && sp.victim.uid !== (e.unit && e.unit.uid)) { if (sp.victim.team === side) lost++; else killed++; }
    }
    const f0 = g.rows.length ? g.rows[0].flag[foe][0] : null, f1 = g.rows.length ? g.rows[g.rows.length - 1].flag[foe][1] : null;
    const sum = [`<span class="lg-di" role="img" aria-label="Command ${fmt(used)} of ${fmt(g.avail)} used"><i></i>${fmt(used)}/${fmt(g.avail)}</span>`];
    if (killed) sum.push(`<span class="lg-di" role="img" aria-label="${killed} enemy unit${killed > 1 ? "s" : ""} out">${ic("out", 13, "#ff9a8a")}${killed}</span>`);
    if (lost) sum.push(`<span class="lg-di" role="img" aria-label="${lost} own unit${lost > 1 ? "s" : ""} lost">${ic("parryX", 13, "#ff9a8a")}${lost}</span>`);
    if (f0 !== null && f0 !== f1) sum.push(`<span class="lg-di" role="img" aria-label="${sideName(foe)} flag ${fmt(f0)} to ${fmt(f1)}">${ic("flag", 13, LIGHT[foe])}${fmt(f0)} → ${fmt(f1)}</span>`);
    return `<div class="lg-div ${side === "N" ? "n" : "s"}" role="heading" aria-level="3" aria-label="Turn ${g.turn}, ${sideName(side)}"><span class="lg-dl"><i style="background:${LIGHT[side]}"></i>TURN ${g.turn}</span><span class="lg-dr">${sum.join("")}</span></div>`;
  }
  function logGroups(st) {
    const groups = []; let cur = null;
    for (const e of st.events || []) {
      if (e.kind === "turn" && e.team) {
        const sp = st.spend.find((x) => x.team === e.team && x.turn === e.turn);
        cur = { turn: e.turn, team: e.team, avail: sp ? sp.cmd : 0, rows: [] }; groups.push(cur); continue;
      }
      if (cur && e.unit && e.action && e.action !== "done") cur.rows.push(e);
    }
    return groups;
  }
  /** The settings bar: the match's real settings, never changing during a match. */
  function logBar(st) {
    const m = App.match, fm = formatOf(m.opts.format);
    const preset = (D.PRESETS || []).concat(D.CANDIDATES || []).some((p) => p.id === m.rs.id) || m.rs.id === D.DEFAULT_RULESET.id;
    const bots = ["N", "S"].filter(isBot);
    const opp = bots.length ? `${ic("bot", 13)}${esc(bots.length === 2 ? [...new Set(bots.map((t) => shortBrain(brainOf(t))))].join(" vs ") : "vs " + shortBrain(brainOf(bots[0])))}` : `${ic("person", 13)}Hot seat`;
    return `<div class="lg-bar"><div class="lg-b1"><b>${esc(fm.label)}</b><span>FOOT ONLY · RULES ${esc(preset ? m.rs.id : m.rs.name)}</span></div>
      <div class="lg-b2"><span>${ic("hourglass", 13)}${E.turnLimit(st)} turns</span><span>${opp}</span><span><i style="background:${LIGHT[st.first]}"></i>${sideName(st.first)} first</span></div></div>`;
  }
  function logRowsHtml(st) {
    const open = App.ui.logRows || {};
    const groups = logGroups(st).reverse();
    let h = "";
    for (const g of groups) h += logDivider(st, g) + g.rows.map((e) => logRow(st, e, !!open[e.i])).join("");
    if (st.phase !== "deploy") h += `<div class="lg-end">Both sides deployed · ${sideName(st.first)} moves first</div>`;
    else h += `<div class="lg-end">Deploying</div>`;
    return h;
  }
  function logHtml(st) { return `<div class="lg">${logBar(st)}<div class="lg-rows">${logRowsHtml(st)}</div></div>`; }
  /** Phone: the field area swaps for the log; the top bar, tag and action panel stay. Desktop: the Recent list. */
  /* Desktop (the Editor, 22 Nov, review of #54; F018-6 for a lasting design): the log is a panel on the field's left.
     1200 px and wider it sits beside the field, open unless the player collapsed it (remembered on this device);
     narrower it starts collapsed and opens over the field. Phone (under 900 px): the field area swaps for the log. */
  const LOG_DOCK = 1200;
  const logDocked = () => window.innerWidth >= LOG_DOCK;
  function logPanelOpen() { return logDocked() ? Store.local("logPanel") !== false : !!App.ui.logOverlay; }
  function toggleLog() {
    if (!wide()) { App.ui.logOpen = !App.ui.logOpen; renderLog(); if (App.ui.logOpen) $("logview").scrollTop = 0; else requestAnimationFrame(updateEdges); return; }
    // Keep the same hex in the middle of the field while the field's width changes (third review: the field jumped).
    const v0 = viewBox(), mid = boardAt(v0.w / 2, v0.h / 2), wasFar = App.ui.zoom == null, k0 = curK();
    if (logDocked()) Store.local("logPanel", !logPanelOpen()); else App.ui.logOverlay = !App.ui.logOverlay;
    if (!wasFar && logDocked()) App.ui.zoom = k0;
    GGApp.render();
    const v1 = viewBox(), sc = $("fieldscroll"), svg = $("board"), k = curK(), off = svgOff(svg);
    sc.scrollLeft = mid[0] * k + off[0] - v1.w / 2; sc.scrollTop = mid[1] * k + off[1] - v1.h / 2;
    requestAnimationFrame(updateEdges);
  }
  function renderLog() {
    const st = App.st, ui = App.ui, el = $("logview"), side = $("logside"), b = $("logbtn"), vp = $("view-play");
    const desk = wide(), on = !desk && !!ui.logOpen, panel = desk && logPanelOpen();
    vp.classList.toggle("log-open", on);
    vp.classList.toggle("log-docked", panel && logDocked());
    vp.classList.toggle("log-over", panel && !logDocked());
    el.hidden = !on; side.hidden = !panel;
    if (b) {
      const fieldMode = on || (panel && !logDocked()), want = fieldMode ? "field" : "log";
      b.hidden = desk && panel && logDocked();   // docked: the panel has its own Hide button
      if (b.dataset.mode !== want) { b.dataset.mode = want; b.innerHTML = ic(fieldMode ? "showField" : "list", 20); b.setAttribute("aria-label", fieldMode ? (desk ? "Hide match log" : "Show field") : "Show match log"); }
    }
    if (on) el.innerHTML = logHtml(st);
    if (panel) {
      const old = side.querySelector(".ls-scroll"), keep = old ? old.scrollTop : 0;
      side.innerHTML = `<button type="button" class="fbtn lg-hide" data-act="log" aria-label="Hide match log">${ic("back", 20)}</button><div class="ls-scroll">${logHtml(st)}</div>`;
      side.querySelector(".ls-scroll").scrollTop = keep;
    }
  }

  Object.assign(GGApp, { logRow, logHtml, logDocked, toggleLog, renderLog });
})();
