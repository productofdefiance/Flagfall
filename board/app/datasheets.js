/* Flagfall Arena — board app (Brief 045): the data sheets: rule sets and the opponent's brains (named so it can't be
   confused with board/data.js). */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, BR, $, esc, toast, Store, App, iconInline, backbar, paintView } = GGApp;   // core.js
  // ---------- Data sheet: rule sets ----------
  const GAME_FIELDS = [
    ["command", "Command per turn", "Shared pool for the whole team. Every action spends it; unspent Command is lost."],
    ["firstTurnCommand", "First player's turn-1 Command", "Offsets the first-mover advantage."],
    ["stamina", "Stamina per unit", "Each unit's cap on what it does in a turn."],
    ["attackCost", "Attack or pull cost", "Stamina and Command. An attack or pull ends the unit's turn."],
    ["braceCost", "Brace cost", "Stamina and Command. Bracing ends the unit's turn."],
    ["braceReduction", "Brace damage reduction", "Taken off every hit on a braced unit."],
    ["staminaAfterBrace", "Stamina after bracing", "What a braced unit starts its next turn with (Light Ranged keeps full Stamina)."],
    ["braceTiredness", "Brace tiredness", "How much Stamina bracing costs next turn (Light Ranged's Second Wind cancels it)."],
    ["staminaFloor", "Lowest starting Stamina", "No unit starts its turn below this, however many penalties stack."],
    ["supportBonus", "Support bonus", "Added to an attack when another attacker is adjacent to the target."],
    ["dodgeDivisor", "Dodge divisor", "Dodge takes 1 off per this many points of incoming Strength. Halved for a braced Light Melee."],
    ["reachPenalty", "Reach penalty", "Reach attacks (2 hexes, straight line) do this much less."],
    ["tackleCost", "Tackle cost", "Extra Stamina to move out of contact with an enemy Melee unit, once a turn."],
    ["keeperHomeReduction", "Keeper at home: damage reduction", "Flagkeeper in its own goal zone takes this much less."],
    ["keeperPullReduction", "Keeper at home: pull reduction", "Pulls on its flag do this much less while the keeper is home."],
    ["keeperCapPenalty", "Keeper movement penalty", "The Flagkeeper's movement cap is this much lower."],
    ["goalZoneReduction", "Goal-zone reduction", "Any other defender in its own goal zone takes this much less."],
    ["minDamage", "Minimum damage", "Every hit and pull does at least this."],
    ["poleHP", "Flagpole HP", "Pull it to 0 for a KO."],
    ["dodgePerHex", "Dodge per open hex (%)", "Room Dodge: each open hex round a Light unit is worth this much. An adjacent enemy blocks its hex and the two either side."],
    ["turnLimit", "Turn limit", "Turns per player. Then more pull damage wins, then less unit cap lost."],
    ["turnLimit5", "Turn limit, 5v5", "v3.4: turns per player at 5v5 (with the per-format switch on)."],
    ["turnLimit7", "Turn limit, 7v7", "v3.4: turns per player at 7v7 (with the per-format switch on)."],
    ["deployRadius", "Deployment radius", "Deploy within this many hexes of your own flag."],
    ["deployRadius5", "Deployment radius, 5v5", "v3.8: deploy within this many hexes of your own flag at 5v5 (with the fields switch on)."],
    // Brief 055 (the Cavalry lab's candidates): shown only on a rule set that sets them (ONLY_IF_SET).
    ["riderUC", "Rider unit cap (UC)", "Brief 055: what a mounted unit counts towards the unit cap, in place of its card's count."],
    ["chargeRideCost", "Charge: Stamina per hex ridden", "Brief 055: times the card's hex cost; Command is spent the same."],
    ["chargeMaxHexes", "Charge: most hexes ridden", "Hexes a Charge may ride in its straight line."],
    ["chargeCountHexes", "Charge: hexes the bonus counts", "Brief 055: the per-hex bonus counts at most this many of the hexes ridden."],
    // Brief 069 (v3.18): the brace benefits' numbers, shown only on a rule set with the new ones
    ["hunkerReduction", "Hunker Down: damage reduction", "v3.18: taken off every hit on a braced Heavy Ranged, in place of the brace damage reduction."],
    ["quickDrawPct", "Quick Draw (%)", "v3.18: a braced Light Ranged shoots back for this share of its own Strength at the first enemy each turn that hits it from 2 or 3 hexes. 0 = off."],
    ["trampleHpPct", "Trample (% of HP left)", "v3.18: a braced Heavy Cavalry's Trample deals this share of the HP it has left after the hit, at least half a point. 0 = the older Trample, a share of its Strength."],
    ["pursuitDamagePct", "Pursuit damage (%)", "Share of the braced Light Cavalry's Strength that Pursuit deals. 0 = no damage, only the Stamina."]
  ];
  const ONLY_IF_SET = ["staminaAfterBrace", "braceTiredness", "riderUC", "chargeRideCost", "chargeMaxHexes", "chargeCountHexes", "hunkerReduction", "quickDrawPct", "trampleHpPct"];
  const SWITCHES = [
    ["tkoNeedsKeeper", "TKO needs the Flagkeeper to fall", "Off: removing every other unit is enough for a TKO."],
    ["defenderSupport", "Defender Support", "A defender with a friend adjacent takes 1 less (does not stack with Brace). Dropped after match 2."],
    ["captureTriggersSpike", "A capture counts as entering", "A unit stepping in after a kill takes a braced Anti-Cavalry's spike damage."],
    ["flagBlocksLine", "A flag blocks the line", "v3.6: a flag hex (held or empty, either side) straight between attacker and target blocks Volley and Reach."],
    ["pullFullStrength", "Pulls at full Strength", "v3.6: a Ranged unit pulls at its full Strength, enemy next to it or not."],
    ["pullCountsForReload", "A pull counts for Reload", "v3.6: a Heavy Ranged that pulls must reload next turn, and can't pull while reloading."],
    ["spearOnArrival", "Set spear hits arrivals only", "v3.6: set spear fires only on a unit arriving next to it (not one already there), and hits a unit at most once a turn."],
    ["rangedHalfWhenAdjacent", "Ranged halved when an enemy is adjacent", "A Ranged unit with an enemy next to it shoots at half Strength."],
    ["dice2d6", "Two dice, graded", "Two d6 added: 2 = −50%, 3 = −25%, 4–10 normal, 11 = +25%, 12 = +50%. Off: one d6 (1 halves, 6 adds half)."],
    ["diceVariety", "Dice variety", "v3.5: with two dice, 4–5 deals 10% less and 9–10 deals 10% more; 6–8 normal. Average unchanged."],
    ["halfPoints", "Half points", "Damage rounds to the nearest half point; 0.5 HP is still in."],
    ["dodgeRoom", "Room Dodge", "Dodge is a percentage from open hexes round the unit, taken off after the roll. Off: 1 per full 4 points of Strength."],
    ["supportPerUnit", "Support per helper", "Support counts every friend next to the target. Off: a flat bonus however many."],
    ["flagHolder", "Flag holder (the flag is a fort)", "Any one friendly unit may stand on its own flag. Its HP pools with the flag's; hits are shared so both fall together; it can only be hit from the goal zone."],
    ["noKeeper", "No designated Flagkeeper", "Lineups have no keeper slot; a TKO needs every unit removed."],
    ["pullSupport", "Pull Support", "A pull gets +Support for every other friendly unit next to the flag."],
    ["zoneHardStop", "Zone of Control is a hard stop", "A unit that enters an enemy zone stops and may not move or swap again that turn. One that starts in a zone may still step out or shift 1."],
    ["holderHoldsHex", "A flag holder stays on its flag after a kill", "v3.1 fix (E1): a holder that kills an adjacent enemy does not step into the emptied hex."],
    ["poolAsOne", "The flag-and-holder pool is one number", "v3.1 fix (E2): a held flag falls only when the pool reaches 0. Shares are rounded only for display and when the holder leaves; the flag keeps the last half point."],
    ["simultaneousToActor", "A double knockout goes to the side that acted", "v3.1 fix (E3): if one action finishes both sides (e.g. the last attacker dies to parry), the side that acted wins."],
    ["parryNeedsSurvivor", "Dead units don't parry", "v3.2: parry fires only if the braced unit is still standing after the hit."],
    ["parryFirstOnly", "Parry once per enemy turn", "v3.2: a braced unit parries only the first adjacent attack against it each enemy turn. Ranged shots and Reach attacks never use it up. It is ready again when it next braces."],
    ["evade", "Evade (Light units)", "v3.3: after an adjacent attack that leaves the target standing, a unit with Evade may keep moving, each step further from the target, with its remaining movement, Stamina and Command. No attack, brace, pull or swap after."],
    ["tackleHexCost", "Tackle costs a hex", "v3.3: breaking tackle costs the leaving unit its own hex cost (Heavy 1, Light 0.5) instead of the flat tackle cost."],
    ["tackleUsesCap", "Tackle uses a hex of movement", "v3.3: breaking tackle also uses up one hex of the unit's movement cap."],
    ["doubleKoToTiebreak", "A double knockout goes to the tiebreaks", "v3.2: if one action finishes both sides, the turn-limit order decides: more pull damage, then less unit cap lost, then a draw."],
    ["turnLimitByFormat", "Turn limit per format", "v3.4: 5v5 and 7v7 each have their own turn limit (Turn limit, 5v5 / 7v7); other formats use Turn limit."],
    ["fields", "One field per format", "v3.8: 5v5 and 7v7 each play on their own field (5v5: 103 hexes, flags D3 and D15, deploy radius 5v5; 7v7: 147 hexes). Off: every format plays on the old 139-hex field."],
    ["routeRule211", "Routes (2.11)", "v3.9: a move walks the cheapest route to the hex you pick (then one that arrives, then fewer dangers, then toward the centre column, then toward your own flag). It stops where it enters a Mark on the way, and set spear can hit it on the way. Off: the move jumps to the hex."],   // Brief 050: the missing comma here (Brief 049) dropped this row and the next and stopped the Rules sheet drawing
    ["limitFlagOnly", "Turn limit: flag damage only (2.7)", "v3.13: at the turn limit, and in a double knockout, more pull damage wins; level on the flag is a draw. Unit cap lost no longer breaks a tie."],
    ["bankEvade", "Evade waits until the turn ends (6.5)", "v3.14: a pending Evade lasts until its side's turn ends. Other units may act first, and the Evade may be split into several moves. It is lost if the unit it attacked is removed."],
    ["trampleAnyAdjacent", "Trample answers any attack from next to it", "v3.18: a Ranged unit's shot from an adjacent hex sets Trample off too. Off: only melee attackers do."],
    ["evadeWaitSupport", "A unit waiting on its Evade gives Support", "v3.14: a unit that has attacked and not yet finished its Evade still gives Support. Off: no Support while it waits."],
  ];
  const CARD_FIELDS = [
    ["icon", "Icon", "icon"],
    ["hp", "HP", "num", 1], ["str", "Strength", "num", 1], ["range", "Range", "num", 1], ["armor", "Armor", "num", 1],
    ["dodge", "Dodge", "bool"], ["hexCost", "Stamina per hex", "num", 0.5], ["cap", "Max hexes", "num", 1], ["zone", "Zone of Control", "bool"],
    ["trait", "Trait", "trait"], ["brace", "When braced", "brace"], ["reload", "Reloads", "bool"], ["evade", "Evade", "bool"], ["beings", "Unit cap (UC)", "num", 1]
  ];
  function rsOptions(selected) {
    return Object.values(App.rulesets).filter((r) => !r.candidate || r.id === selected).sort((a, b) => a.name.localeCompare(b.name)).map((r) => `<option value="${esc(r.id)}" ${r.id === selected ? "selected" : ""}>${esc(r.name)}</option>`).join("");
  }
  function rsBar() {
    const inMatch = App.match && App.st && App.st.phase !== "over" ? `The match in progress uses its own copy of “${esc(App.match.rs.name)}”. Changes apply to the next match.` : "Changes apply to the next match you start.";
    return `<div class="rsbar"><label for="rs-pick" class="saved">Rule set</label><select id="rs-pick">${rsOptions(App.editId)}</select>
      <button class="btn primary" data-act="rs-save" ${App.dirty ? "" : "disabled"}>Save</button>
      <input type="text" id="rs-newname" placeholder="New set name" aria-label="New rule set name">
      <button class="btn" data-act="rs-saveas">Save as new set</button>
      <button class="btn" data-act="rs-revert" ${App.dirty ? "" : "disabled"}>Revert</button>
      <button class="btn danger" data-act="rs-delete" ${Object.keys(App.rulesets).length > 1 ? "" : "disabled"}>Delete set</button>
      <span id="rs-status" class="${App.dirty ? "dirty" : "saved"}">${App.dirty ? "Unsaved changes" : Store.mode === "db" ? "Saved with the board" : "Saved on this device only"}</span></div>
      <p class="note">${inMatch} Every match records the rule set it was played with.</p>`;
  }
  const sheetTabs = (on) => `<div class="seg" style="max-width:320px"><button type="button" data-act="go-units" aria-pressed="${on === "units"}">Unit data</button><button type="button" data-act="go-rules" aria-pressed="${on === "rules"}">Rules</button></div>`;
  function renderUnits() {
    const rs = App.edit, el = $("view-units");
    if (!rs) { el.innerHTML = ""; return; }
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Unit data", App.sheetBack === "play" && App.st ? "play" : "home")}${sheetTabs("units")}${rsBar()}`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Code</th><th>Name</th>${CARD_FIELDS.map((f) => `<th>${f[1]}</th>`).join("")}</tr></thead><tbody>`;
    for (const code in rs.cards) {
      const c = rs.cards[code];
      if (!c.icon) c.icon = D.DEFAULT_ICON_BY_CODE[code] || "heavyMelee";
      h += `<tr><td><span style="display:inline-flex;gap:4px;align-items:center">${iconInline(c.icon, "var(--ink)", 16)} <b>${esc(code)}</b></span></td><td><input type="text" data-card="${code}" data-field="name" value="${esc(c.name)}" style="width:150px"></td>`;
      for (const [k, , type, step] of CARD_FIELDS) {
        if (type === "num") h += `<td><input type="number" min="0" step="${step}" data-card="${code}" data-field="${k}" value="${c[k]}"></td>`;
        else if (type === "bool") h += `<td><input type="checkbox" data-card="${code}" data-field="${k}" ${c[k] ? "checked" : ""} aria-label="${k}"></td>`;
        else { const opts = type === "trait" ? D.TRAITS : type === "icon" ? D.ICONS : D.BRACES; h += `<td><select data-card="${code}" data-field="${k}">${Object.keys(opts).map((o) => `<option value="${o}" ${o === c[k] ? "selected" : ""}>${esc(opts[o])}</option>`).join("")}</select></td>`; }
      }
      h += `</tr>`;
    }
    h += `</tbody></table></div>`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Brace benefit numbers</th><th>Value</th><th>What it does</th></tr></thead><tbody>
      <tr><td>Set spear damage</td><td><input type="number" min="0" step="1" data-top="spikeDamage" value="${rs.spikeDamage}"></td><td class="desc">A braced unit with “Set spear” hits the first enemy to enter a hex next to it, once per enemy turn.</td></tr>
      <tr><td>Parry damage</td><td><input type="number" min="0" step="0.5" data-top="parryDamage" value="${rs.parryDamage}"></td><td class="desc">A braced unit with “Parry” hits back an adjacent attacker that hits it. Used when Parry % is 0.</td></tr>
      <tr><td>Parry %</td><td><input type="number" min="0" step="1" data-top="parryPct" value="${rs.parryPct || 0}"></td><td class="desc">Parry as this share of the attacker's Strength, to the half point. 0 = use the flat number above.</td></tr></tbody></table></div>`;
    h += `<p class="note">Traits and brace benefits are picked from a list because each one is a rule in the engine. A new kind of trait or benefit needs a code change; any number here does not.</p></div></div>`;
    paintView(el, h);
  }
  /** Brief 049: the rows that state the turn-limit order say it as this rule set plays it (v3.13, limitFlagOnly: flag
      damage only; older rule sets keep their text). */
  function orderText(rs, k, desc) {
    // Brief 050 (v3.14, bankEvade): the Evade row as the amended 6.5 reads.
    if (k === "evade" && rs.switches && rs.switches.bankEvade) return "After an adjacent attack that leaves the target standing, a unit with Evade may keep moving, each step further from the target, with its remaining movement, Stamina and Command. " + (rs.switches.evadeWaitSupport ? "It still gives Support; no attack, brace, pull or swap after." : "No Support while it waits; no attack, brace, pull or swap after.");
    // Brief 069 (v3.18): Heavy Ranged has its own number, and no card has Second Wind any more
    if (k === "braceReduction" && Object.values(rs.cards || {}).some((c) => c.brace === "hunker")) return "Taken off every hit on a braced unit, except a Heavy Ranged (Hunker Down has its own number).";
    if (k === "braceTiredness" && !Object.values(rs.cards || {}).some((c) => c.brace === "fullStamina")) return "How much Stamina bracing costs next turn.";
    if (!(rs.switches && rs.switches.limitFlagOnly)) return desc;
    if (k === "turnLimit") return "Turns per player. Then more pull damage wins; level on the flag is a draw.";
    if (k === "doubleKoToTiebreak") return "v3.2: if one action finishes both sides, the turn-limit order decides: more pull damage, then a draw (v3.13: unit cap lost no longer counts).";
    return desc;
  }
  function renderRules() {
    const rs = App.edit, el = $("view-rules");
    if (!rs) { el.innerHTML = ""; return; }
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Rules", App.sheetBack === "play" && App.st ? "play" : "home")}${sheetTabs("rules")}${rsBar()}`;
    h += `<div class="formrow"><label>Set name<input type="text" data-top="name" value="${esc(rs.name)}" style="width:240px"></label><label>Note<input type="text" data-top="note" value="${esc(rs.note || "")}" style="width:min(520px,80vw)"></label></div>`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Number</th><th>Value</th><th>What it does</th></tr></thead><tbody>`;
    // Brief 013: v3.4 on stores "Brace tiredness"; older rule sets keep "Stamina after bracing". Show only the one a set has.
    for (const [k, label, desc] of GAME_FIELDS.filter(([k]) => (k === "pursuitDamagePct" ? rs.game.trampleHpPct !== undefined : !ONLY_IF_SET.includes(k) || rs.game[k] !== undefined))) h += `<tr><td>${label}</td><td><input type="number" min="0" step="${k === "riderUC" || k === "chargeRideCost" ? 0.5 : 1}" data-game="${k}" value="${rs.game[k] === undefined ? "" : rs.game[k]}"></td><td class="desc">${orderText(rs, k, desc)}</td></tr>`;
    h += `</tbody></table></div>`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Switch</th><th>On</th><th>What it does</th></tr></thead><tbody>`;
    for (const [k, label, desc] of SWITCHES) h += `<tr><td>${label}</td><td><input type="checkbox" data-switch="${k}" ${rs.switches[k] ? "checked" : ""} aria-label="${label}"></td><td class="desc">${orderText(rs, k, desc)}</td></tr>`;
    h += `</tbody></table></div><p class="note">Lineups are picked on the New game screens, not here.</p></div></div>`;
    paintView(el, h);
  }
  function markDirty() {
    App.dirty = true;
    document.querySelectorAll("#rs-status").forEach((s) => { s.textContent = "Unsaved changes"; s.className = "dirty"; });
    document.querySelectorAll('[data-act="rs-save"],[data-act="rs-revert"]').forEach((b) => (b.disabled = false));
  }
  function onSheetInput(e) {
    const t = e.target, rs = App.edit;
    if (!rs || !t.dataset) return;
    const num = () => { const v = parseFloat(t.value); return isNaN(v) || v < 0 ? null : v; };
    if (t.dataset.card) {
      const c = rs.cards[t.dataset.card], f = t.dataset.field;
      if (t.type === "checkbox") c[f] = t.checked;
      else if (t.type === "number") { const v = num(); if (v === null) return; c[f] = v; }
      else c[f] = t.value;
    } else if (t.dataset.game) { const v = num(); if (v === null) return; rs.game[t.dataset.game] = v; }
    else if (t.dataset.switch) rs.switches[t.dataset.switch] = t.checked;
    else if (t.dataset.top) { if (t.type === "number") { const v = num(); if (v === null) return; rs[t.dataset.top] = v; } else rs[t.dataset.top] = t.value; }
    else return;
    markDirty();
  }
  function validateRs(rs) {
    for (const k in rs.cards) { const c = rs.cards[k]; if (c.hp < 1 || c.cap < 1 || c.range < 1 || c.hexCost <= 0) return `${c.name}: HP, range, max hexes and Stamina per hex must be above 0.`; }
    if (!rs.name.trim()) return "Give the rule set a name.";
    return null;
  }
  async function saveRs(asNew) {
    const rs = E.clone(App.edit);
    if (asNew) {
      const nm = ($("rs-newname").value || "").trim();
      if (!nm) { toast("Type a name for the new set first."); return; }
      rs.name = nm; rs.id = nm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Date.now().toString(36);
    }
    const err = validateRs(rs);
    if (err) { toast(err); return; }
    rs.updated = new Date().toISOString();
    App.rulesets[rs.id] = rs; App.editId = rs.id; App.edit = E.clone(rs); App.dirty = false;
    Store.local("editId", rs.id);
    renderSheets();
    try { await Store.saveRuleset(rs); toast(`Saved “${rs.name}”.`); } catch (e) { /* toast already shown */ }
  }

  // ---------- Opponent: brains ----------
  function renderOpponent() {
    const el = $("view-opponent"), b = App.brainEdit;
    if (!b) { el.innerHTML = ""; return; }
    const opts = Object.values(App.brains).sort((x, y) => x.name.localeCompare(y.name)).map((x) => `<option value="${esc(x.id)}" ${x.id === App.brainId ? "selected" : ""}>${esc(x.name)}</option>`).join("");
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Opponent")}<p class="note">How the bot thinks. Each turn it tries every legal action, plays each one out on a scratch copy of the match, scores the result with the weights below, and takes the best. Higher weight means it cares more. It cannot break a rule: it only picks from what the engine allows. Skill and style sliders come with the Teams screen.</p>`;
    h += `<div class="rsbar"><label for="br-pick" class="saved">Brain</label><select id="br-pick">${opts}</select>
      <button class="btn primary" data-act="br-save" ${App.brainDirty ? "" : "disabled"}>Save</button>
      <input type="text" id="br-newname" placeholder="New brain name" aria-label="New brain name">
      <button class="btn" data-act="br-saveas">Save as new brain</button>
      <button class="btn" data-act="br-revert" ${App.brainDirty ? "" : "disabled"}>Revert</button>
      <button class="btn danger" data-act="br-delete" ${Object.keys(App.brains).length > 1 ? "" : "disabled"}>Delete brain</button>
      <span id="br-status" class="${App.brainDirty ? "dirty" : "saved"}">${App.brainDirty ? "Unsaved changes" : ""}</span></div>
      <p class="note">A match uses its own copy of the brain it started with. Changes apply to the next match.</p>`;
    const signed = (group, k) => group === "approach" && /^tempo(First|Second)$/.test(k);   // Brain 8's opening sliders run from -1 to +1
    const ending = (group, k) => group === "victory" && /^(finish|clockWin|draw|clockLoss|finished)$/.test(k);   // Brain 9's victory values may be negative
    const row = (group, k) => { const [label, desc] = BR.BRAIN_LABELS[group + "." + k] || BR.BRAIN_LABELS[k] || [k, ""]; const lo = signed(group, k) ? -1 : ending(group, k) ? -10 : 0; return `<tr><td>${esc(label)}</td><td><input type="number" step="0.05" min="${lo}"${signed(group, k) ? ' max="1"' : ending(group, k) ? ' max="10"' : ""} data-brain="${group}" data-field="${k}" value="${b[group][k]}"></td><td class="desc">${esc(desc)}</td></tr>`; };
    const table = (group, head) => `<div class="tablewrap"><table class="data"><thead><tr><th>${head}</th><th>Value</th><th>What it means</th></tr></thead><tbody>${Object.keys(b[group]).map((k) => row(group, k)).join("")}</tbody></table></div>`;
    if (b.model) {   // Brain 5: one value model (Brief 006)
      h += `<p class="note">${esc(b.name)} plans its whole turn and scores every plan the same way: what it gains, what it risks next turn, and what it leaves for next turn. These weights are that score.</p>`;
      h += table("model", "Weight") + (b.plan5 ? table("plan5", "Planning") : "");
      if (b.lead) h += `<p class="note">The lead (Brain 7): five behaviours, each switched on with 1 and off with 0, then the numbers they use. With all five off it plays exactly like Brain 5.</p>` + table("lead", "Lead");
      if (b.approach) h += `<p class="note">The approach (Brain 8): four behaviours, each switched on with 1 and off with 0, then the numbers they use. The two opening sliders run from -1 (sit back) to +1 (attack). With all four off it plays exactly like Brain 5.</p>` + table("approach", "Approach");
      if (b.victory) h += `<p class="note">Victory values (Brain 9): how much each way a game can end is worth to it. With "Play to finish" at 0 it plays exactly like Brain 8. These are its taste, not the rules.</p>` + table("victory", "Victory");
      if (b.spend) h += `<p class="note">The opening (Brain 9): whether it spends spare Command on its first turn.</p>` + table("spend", "Opening");
      if (b.cav) h += `<p class="note">Cavalry (Brief 012): how it plays mounted units and who it keeps on its flag. Read only with rule sets that have mounted units.</p>` + table("cav", "Cavalry");
      if (b.perFormat && Object.values(b.perFormat).some((o) => Object.keys(o).length)) h += `<p class="note">Per-format values: ${esc(Object.entries(b.perFormat).filter(([, o]) => Object.keys(o).length).map(([f, o]) => `${f}v${f}: ` + Object.entries(o).map(([k, v]) => `${k} ${v}`).join(", ")).join("; "))}. They replace the values above in that format.</p>`;
    } else h += table("weights", "Weight");
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Setting</th><th>Value</th><th>What it means</th></tr></thead><tbody>${Object.keys(b.settings).map((k) => row("settings", k)).join("")}</tbody></table></div></div></div>`;
    paintView(el, h);
  }
  function onBrainInput(e) {
    const t = e.target;
    if (!t.dataset.brain) return;
    const sg = t.dataset.brain === "approach" && /^tempo(First|Second)$/.test(t.dataset.field), en = t.dataset.brain === "victory" && /^(finish|clockWin|draw|clockLoss|finished)$/.test(t.dataset.field);
    const v = parseFloat(t.value), lo = sg ? -1 : en ? -10 : 0, hi = sg ? 1 : en ? 10 : Infinity;   // Brain 8's opening sliders: -1 to +1; Brain 9's victory values: -10 to 10
    if (isNaN(v) || v < lo || v > hi) return;
    App.brainEdit[t.dataset.brain][t.dataset.field] = v; App.brainDirty = true;
    const s = $("br-status"); s.textContent = "Unsaved changes"; s.className = "dirty";
    document.querySelectorAll('[data-act="br-save"],[data-act="br-revert"]').forEach((x) => (x.disabled = false));
  }
  async function saveBrain(asNew) {
    const b = E.clone(App.brainEdit);
    if (asNew) {
      const nm = ($("br-newname").value || "").trim();
      if (!nm) { toast("Type a name for the new brain first."); return; }
      b.name = nm; b.id = nm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Date.now().toString(36);
    }
    App.brains[b.id] = b; App.brainId = b.id; App.brainEdit = E.clone(b); App.brainDirty = false;
    renderOpponent();
    try { await Store.saveSet("brains", b); toast(`Saved “${b.name}”.`); } catch (e) { /* toast shown */ }
  }
  function renderSheets() { if (App.view === "units") renderUnits(); if (App.view === "rules") renderRules(); if (App.view === "opponent") renderOpponent(); }

  Object.assign(GGApp, { renderUnits, renderRules, onSheetInput, saveRs, renderOpponent, onBrainInput, saveBrain,
    renderSheets });
})();
