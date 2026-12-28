/* Flagfall Arena — board app (Brief 045): the Lineup screen. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, BR, Squad, $, esc, UI, sideName, fmt, ic, Store, WT, formatOf, beingsOf, App, iconKey, tokenInline,
    teamColor, statLine, show, backbar, paintView } = GGApp;   // core.js
  const { startMatch, startRematch } = GGApp;   // matches.js
  const { unitCardHtml } = GGApp;   // sheets.js
  const { rsIdOf, brainIdOf, keptKey, keepSquad, tidyPick } = GGApp;   // newgame.js
  // ---------- Lineup (Brief 030 §4–5) ----------
  /** The rule set, format and squad rule the Lineup screen picks for: the finished match's during a rematch (Brief
      029), else the New game screen's. */
  const lineupCtx = () => (App.rematch ? { rs: App.rematch.rs, format: App.rematch.format, rule: App.rematch.from.opts.squadRule || "open" }
    : { rs: App.rulesets[rsIdOf(App.setup)] || D.DEFAULT_RULESET, format: App.setup.format, rule: App.setup.squad || "open" });
  /** The pick on screen: a human side's, or the bot lineup being picked for this game. */
  const curPick = () => (App.lineupMode === "bot" ? App.botEdit : App.picks[App.lineupSide]);
  /** Brief 071-2: after every change to your units, keep the squad as leaving now would, so the back arrow, Home and the
      app closing all keep it: a squad that may start is kept; an empty one forgets what was kept (the default next time);
      a blocked one, or the squad as the screen opened on it, leaves what was kept before. Never during a rematch (it
      keeps its squads once it starts) and never for the bot's squad. */
  function keepEdit() {
    const t = App.lineupSide, was = App.lineupOpened && App.lineupOpened[t], pick = App.picks[t];
    if (App.rematch || App.lineupMode === "bot" || !was || !pick) return;
    const { rs, format, rule } = lineupCtx(), same = (p) => { const x = tidyPick(p); return x.keeper + JSON.stringify(Object.entries(x.counts).sort()); };
    const empty = !Object.values(pick.counts).some((n) => n > 0);
    const back = same(pick) === same(was.pick) || Squad.check(rs, formatOf(format).size, pick, rule).status === "blocked";
    keepSquad(keptKey(format, rule, t), empty ? null : back ? was.kept : pick);
  }
  const botSide = () => { if (App.rematch || !App.setup) return null; const b = ["N", "S"].filter((t) => App.setup.players[t].type === "bot"); return b.length === 1 && App.setup.squad !== "random" ? b[0] : null; };
  function openLineup(t) {
    App.lineupSide = t; App.lineupShortAt = 0;
    show("lineup");
    if (App.lineupQueue.length > 1 && App.lineupMode !== "bot") {
      GGApp.showCover(`<h2>${sideName(t)} lineup</h2><p>${sideName(E.foeOf(t))}, look away. ${sideName(t)} picks its units without the other side seeing.</p><button class="btn" data-act="cover-ok">I'm ${sideName(t)}</button>`);
    }
  }
  /** The − / count / + stepper for one card, as on the Lineup row and the card's pinned bar. */
  function stepper(rs, pick, code, used, size, canAdd) {
    const c = rs.cards[code], n = pick.counts[code] || 0;
    return `<span class="stepper"><button type="button" class="step-btn" data-act="pick-minus" data-card="${code}" aria-label="One fewer ${esc(c.name)}" ${n ? "" : "disabled"}>−</button>
        <span class="cnt" aria-label="${n} ${esc(c.name)}">${n}</span>
        <button type="button" class="step-btn" data-act="pick-plus" data-card="${code}" aria-label="One more ${esc(c.name)}" ${canAdd === undefined ? (used + E.ucOf(rs, c) <= size ? "" : "disabled") : canAdd ? "" : "disabled"}>+</button></span>`;
  }
  /** The unit card over the Lineup screen (Brief 009 §5): the card's base numbers, its abilities, and a pinned bar with a live stepper. */
  function renderLineupCard() {
    const el = $("lsheet"), dim = $("lscrim"), code = App.lineupCard;
    if (!code || App.view !== "lineup" || !curPick()) { el.hidden = true; dim.hidden = true; return; }
    const t = App.lineupSide, { rs, format, rule } = lineupCtx(), size = formatOf(format).size;
    const c = rs.cards[code]; if (!c) { App.lineupCard = null; el.hidden = true; dim.hidden = true; return; }
    const pick = curPick(), used = beingsOf(rs, pick), r = UI.rangeStat(c), st = Squad.row(rs, code, rule, size, pick);
    const keepScroll = el.querySelector(".ls-body") ? el.querySelector(".ls-body").scrollTop : 0;
    el.innerHTML = `<div class="ls-body card-sheet">${unitCardHtml(rs, code, { team: t, closeAct: "lineup-card-close",
        stats: [["HP", fmt(c.hp)], ["Str", fmt(c.str)], [r.label, fmt(r.val)], ["Move", fmt(c.cap)], ["Stamina", fmt(c.stamina !== undefined ? c.stamina : rs.game.stamina)]] })}</div>
      <div class="ls-bar" style="background:var(--${t === "N" ? "northArc" : "southArc"});border-top-color:${teamColor(t)}">
        <div><div class="ls-1">${App.lineupMode === "bot" ? sideName(t).toUpperCase() + " LINEUP" : "IN YOUR LINEUP"}</div><div class="ls-2">${st.locked ? esc(st.locked) : `${used} of ${size} unit cap`}</div></div>${st.locked ? "" : stepper(rs, pick, code, used, size, st.canAdd)}</div>`;
    const wasHidden = el.hidden;
    el.hidden = false; dim.hidden = false;
    el.querySelector(".ls-body").scrollTop = keepScroll;
    if (wasHidden) { const b = el.querySelector('[data-act="lineup-card-close"]'); if (b) b.focus(); }
  }
  /** One line of numbers: HP, Strength, Range (Ranged) or Reach (Anti-Cavalry) or nothing (melee, mounted), Move. */
  function unitNums(rs, c) {
    const kind = UI.typeOf(c), n = (icon, v, l) => `<span class="un" title="${l}">${ic(icon, 13)}<b>${fmt(v)}</b></span>`;
    return n("heart", c.hp, "HP") + n("maul", c.str, "Strength") + (kind === "Ranged" ? n("target", c.range, "Range") : kind === "Anti-Cavalry" ? n("reach", UI.rangeStat(c).val, "Reach") : "") + n("arrow", c.cap, "Move")
      + (E.ucOf(rs, c) !== 1 ? `<span class="uc-tag">${fmt(E.ucOf(rs, c))} UC</span>` : "");   // Brief 055: 1.5 UC riders
  }
  function renderLineup() {
    const t = App.lineupSide, { rs, format, rule } = lineupCtx(), size = formatOf(format).size;
    const pick = curPick(), col = teamColor(t), used = beingsOf(rs, pick), bot = App.lineupMode === "bot";
    const kc = pick.keeper ? rs.cards[pick.keeper] : null;
    // Brief 012: 5v5 and 7v7 stay foot only, so mounted rows aren't listed there (unless a kept lineup holds one: it shows, marked)
    const cards = Object.keys(rs.cards).filter((code) => Squad.cavalryFormat(size) || !Squad.isMounted(rs.cards[code]) || pick.counts[code]);
    // Brief 055: a half UC (a rider at 1.5) fills half a pip; with whole UC this is the old row exactly.
    const pips = Array.from({ length: Math.max(size, Math.ceil(used)) }, (_, i) => { const fill = i < size ? col : "var(--attack)", half = used - i > 0 && used - i < 1;
      return `<span class="${i < used ? "on" : ""}" style="${half ? `background:linear-gradient(90deg,${fill} 50%,transparent 50%)` : i < used ? `background:${fill}` : ""}"></span>`; }).join("");
    const rows = cards.map((code) => {
      const c = rs.cards[code], n = pick.counts[code] || 0, st = Squad.row(rs, code, rule, size, pick);
      const name = `<button type="button" class="un-name" data-act="lineup-card" data-card="${code}" aria-label="${esc(c.name)}: unit information">${esc(c.name)}${ic("info", 16, "var(--muted)")}</button>`;
      if (st.locked && !n) return `<div class="urow locked"><span class="lock">${ic("lock", 14, "#fff")}</span><span class="un-main">${name}<span class="un-why">${esc(st.locked)}</span></span></div>`;
      return `<div class="urow ${n ? "on" : ""}${st.locked ? " bad" : ""}" style="${n ? `border-color:${st.locked ? "var(--attack)" : col}` : ""}">${tokenInline(iconKey(rs, code), t, 26)}
        <span class="un-main">${name}<span class="un-nums">${st.locked ? `<span class="un-why">${esc(st.locked)}</span>` : unitNums(rs, c)}</span></span>
        ${stepper(rs, pick, code, used, size, st.canAdd)}</div>`;
    }).join("");
    const chk = Squad.check(rs, size, pick, rule);
    const kept = !bot && App.lineupKept && App.lineupKept[t] && !App.rematch;
    const title = bot ? `${sideName(t)} lineup` : App.lineupQueue.length > 1 ? `${sideName(t)} lineup` : "Your lineup";
    const last = bot || App.lineupQueue[App.lineupQueue.length - 1] === t;
    const label = bot ? "Done" : last ? "Start match" : "Next: " + sideName(E.foeOf(t)) + " lineup";
    const bs = !bot && last ? botSide() : null;
    let botBlock = "";
    if (bs) {   // Brief 064-2: the squad the bot side will field (its own, or the one you set). The whole box opens it (Pick
      // or Edit); one button top right is Mirror (nothing set) or Reset (set), in the same spot.
      const set = App.botPicks && App.botPicks[bs], fp = set || botOwnPick(bs), bc = teamColor(bs), name = sideName(bs);
      const mw = set ? null : mirrorWhy(pick), uc = `${fmt(beingsOf(rs, fp))} of ${size} UC`;
      const corner = set ? `<button type="button" class="btn bp-corner" data-act="botpick-reset">Reset</button>`
        : `<button type="button" class="btn bp-corner${mw ? " dis" : ""}" data-act="botpick-mirror" ${mw ? `aria-disabled="true" data-why="${esc(mw)}"` : ""}>Mirror</button>`;
      botBlock = `<div class="lu-rule"></div><div class="bp-blk bp-tap" role="button" tabindex="0" data-act="${set ? "botpick-edit" : "botpick-open"}" data-set="${set ? "you" : "bot"}"
          aria-label="${esc(name)} lineup, ${uc}. Open to ${set ? "edit" : "pick"} it." style="border-color:${bc};background:var(--${bs === "N" ? "northArc" : "southArc"})">
          <div class="bp-1" style="color:${bc}">${ic("bot", 18, bc)}${name} lineup${ic("fwd", 16, bc)}</div>${corner}
          <div class="hint bp-uc">${uc} · ${esc(Squad.label(rule))}</div>
          <div class="bp-chips">${Object.keys(rs.cards).filter((c) => fp.counts[c]).map((c) => `<span class="bp-chip">${tokenInline(iconKey(rs, c), bs, 16)}${fp.counts[c]} ${esc(rs.cards[c].name)}</span>`).join("")}</div></div>`;
    }
    const back = bot ? backbar(title).replace('data-act="go" data-to="home" aria-label="Back"', 'data-act="botpick-back" aria-label="Back to Your lineup"')
      : App.rematch ? backbar(title).replace('data-act="go" data-to="home"', 'data-act="rematch-back"') : backbar(title, "setup").replace('aria-label="Back"', 'aria-label="Back to New game"');
    const blocked = chk.status === "blocked";
    // Brief 064-2: on the bot's Pick lineup screen, Mirror copies the human's pick it was opened from; greyed (with its
    // reason) while there's nothing legal to copy.
    const mirrorOn = bot && !!botSide();
    const mw = mirrorOn ? mirrorWhy() : null;
    const nw = mirrorOn ? ";min-width:0;white-space:nowrap" : "";
    const mirror = mirrorOn ? `<button class="btn${mw ? " dis" : ""}" data-act="lineup-mirror" style="flex:1${nw}" ${mw ? `aria-disabled="true" data-why="${esc(mw)}"` : ""}>Mirror</button>` : "";
    paintView($("view-lineup"), `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
      ${back}
      <p class="note">${sideName(t)} · Squad rule: ${esc(Squad.label(rule))}.${bot ? " For this game only." : kept ? " Kept from last time." : ""}</p>
      <div class="counter"><div class="row" style="justify-content:space-between"><span class="lab" style="font:600 13px/1 var(--body)">Unit cap (UC)</span><span class="num" style="font:600 15px/1 var(--num)">${fmt(used)}/${size}</span></div><div class="pips">${pips}</div></div>
      <div class="ikey">${[["heart", "HP"], ["maul", "Strength"], ["target", "Range"], ["reach", "Reach"], ["arrow", "Move"]].map(([i, l]) => `<span>${ic(i, 12)}${l}</span>`).join("")}</div>
      ${kc ? `<div class="field"><label for="keeper-pick">Flagkeeper</label>
        <div class="keeper">${tokenInline(iconKey(rs, pick.keeper), t, 34, true)}<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
          <select class="inp" id="keeper-pick" data-keeper="1" style="height:40px;font-weight:600">${cards.map((c) => `<option value="${c}" ${c === pick.keeper ? "selected" : ""}>${esc(rs.cards[c].name)}</option>`).join("")}</select>
          <span class="hint">${statLine(kc)}. Moves ${E.capOf({ rs }, { card: pick.keeper, fk: true })} as keeper.</span></div></div></div>` : ""}
      <div class="urows">${rows}</div>${botBlock}
    </div><div class="lpill" id="lpill" role="status" hidden></div><div class="footer"><button class="btn" data-act="lineup-reset" style="flex:1${nw}">Clear</button>${mirror}
      <button class="btn primary${blocked ? " dis" : ""}" data-act="lineup-next" style="flex:2${nw}" ${blocked ? `aria-disabled="true" data-why="${esc(chk.reason)}"` : ""}>${label}</button></div></div>`);
  }
  /** The board's dark pill above the Lineup footer, for 3 seconds. */
  function lineupPill(msg) {
    const el = $("lpill"); if (!el || !msg) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(lineupPill._t); lineupPill._t = setTimeout(() => { const x = $("lpill"); if (x) x.hidden = true; }, 3000);
  }
  /** Start match (or Done, or Next) on the Lineup screen: the squad check first; a short squad with room for another
      unit needs a second tap within 4 seconds. One with no unit that still fits starts on the first tap (Brief 055). */
  function lineupNext() {
    const t = App.lineupSide, { rs, format, rule } = lineupCtx(), size = formatOf(format).size, bot = App.lineupMode === "bot";
    const chk = Squad.check(rs, size, curPick(), rule);
    if (chk.status === "blocked") { lineupPill(chk.reason); return; }
    if (chk.status === "short" && chk.room) {
      const now = Date.now();
      if (!App.lineupShortAt || now - App.lineupShortAt > 4000) {
        App.lineupShortAt = now;
        lineupPill(`You're ${chk.short} UC short. Tap ${bot ? "Done" : App.lineupQueue[App.lineupQueue.length - 1] === t ? "Start match" : "Next"} again to play short.`);
        return;
      }
    }
    App.lineupShortAt = 0;
    if (bot) { App.botPicks = App.botPicks || {}; App.botPicks[t] = E.clone(App.botEdit); App.lineupMode = "human"; App.botEdit = null; App.lineupSide = App.botReturn; App.lineupCard = null; show("lineup"); return; }
    const i = App.lineupQueue.indexOf(t);
    if (i < App.lineupQueue.length - 1) { openLineup(App.lineupQueue[i + 1]); return; }
    // Brief 071-2: the squads that start are kept, each under its own format, squad rule and side
    const picks = App.picks, sides = App.lineupQueue.slice();
    if (App.rematch ? startRematch(App.rematch.c, picks) : startMatch()) for (const s of sides) keepSquad(keptKey(format, rule, s), picks[s]);
  }
  /** Brief 064-2: why Mirror can't copy the human's pick (nothing picked, or the squad rule blocks it), or null. */
  function mirrorWhy(humanPick) {
    const { rs, format, rule } = lineupCtx(), size = formatOf(format).size, pick = humanPick || (App.picks && App.picks[App.botReturn]);
    if (!pick || !Object.values(pick.counts || {}).some((n) => n > 0)) return "Pick your own units first.";
    const chk = Squad.check(rs, size, pick, rule);
    return chk.status === "blocked" ? chk.reason : null;
  }
  /** The squad a bot side fields when nobody sets it: drawn from the seed exactly as startMatch draws it. */
  function botOwnPick(bs) {
    const s = App.setup, { rs, format, rule } = lineupCtx(), size = formatOf(format).size, p = s.players[bs];
    const mix = rule === "open" ? (p.mix || "open") : rule;
    return WT.squadCounts(rs, size, mix, s.seed, bs, App.brains[brainIdOf(p)] || BR.DEFAULT_BRAINS.standard);
  }
  /** Brief 064-2, the bot box on your Lineup screen: Mirror sets the bot side's squad to a copy of yours (one copy per
      tap); Reset gives it back its own. A Reset tapped within 0.6 s of a Mirror (a double tap on the same spot) is ignored. */
  function boxMirror() {
    const bs = botSide(); if (!bs || App.lineupMode === "bot") return;
    const pick = curPick(), why = mirrorWhy(pick);
    if (why) { lineupPill(why); return; }
    App.botPicks = App.botPicks || {}; App.botPicks[bs] = E.clone(pick); App.mirrorAt = Date.now();
    renderLineup();
    lineupPill(`${sideName(bs)} lineup now matches yours.`);
  }
  function boxReset() {
    const bs = botSide(); if (!bs || App.lineupMode === "bot" || Date.now() - (App.mirrorAt || 0) < 600) return;
    if (App.botPicks) delete App.botPicks[bs];
    renderLineup();
    lineupPill(`${sideName(bs)} picks its own lineup again.`);
  }
  /** Mirror (Brief 064, moved by 064-2 to the bot's Pick lineup screen): the pick on this screen becomes an exact copy of
      the human's, unit for unit and keeper. Done keeps it, the back arrow throws it away, as any pick here. One copy per tap. */
  function lineupMirror() {
    const bs = botSide(); if (!bs || App.lineupMode !== "bot") return;
    const why = mirrorWhy();
    if (why) { lineupPill(why); return; }
    App.botEdit = E.clone(App.picks[App.botReturn]);
    App.lineupShortAt = 0;
    renderLineup();
    if (App.lineupCard) renderLineupCard();
    lineupPill(`${sideName(bs)} lineup now matches yours.`);
  }
  /** Pick <Side> lineup: the bot side's lineup for this game, starting from a picked one or the bot's own choice. */
  function openBotPick() {
    const bs = botSide(); if (!bs) return;
    App.botReturn = App.lineupSide; App.lineupMode = "bot"; App.lineupSide = bs; App.lineupShortAt = 0;
    App.botEdit = E.clone(App.botPicks && App.botPicks[bs] ? App.botPicks[bs] : botOwnPick(bs));
    App.lineupCard = null; show("lineup");
  }

  Object.assign(GGApp, { curPick, keepEdit, botSide, openLineup, renderLineupCard, renderLineup, lineupNext, openBotPick, lineupMirror, boxMirror, boxReset });
})();
