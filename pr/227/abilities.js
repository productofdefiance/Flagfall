/* Flagfall Arena — the shared ability text (Brief 053). Every brace ability and every special, keyed as data.js keys them
   (a card's `brace` and `special`), with its name and one plain line worded from the rule set's numbers. The unit card
   (ui.js cardSections and specialAbout) and the primer's {special:<code>} token read this one file, so a lesson and the
   card can never name an ability differently. Text only: no rules here (the engine plays them). Moved from ui.js in
   Brief 053 with no change of wording. */
(function (root) {
  "use strict";
  const E = typeof module !== "undefined" ? require("./engine.js") : root.GGEngine;
  const fmt = E.fmt;

  /** "Enemies that step next to it stop." The Mark line, which Cover Fire repeats. */
  const markText = (rs) => ((rs.switches || {}).zoneHardStop ? "Enemies that step next to it stop." : "Enemies that step next to it stop, then may shift one hex.");
  const times = (m) => (m === 2 ? "Twice" : m === 1 ? "A normal hit:" : `${fmt(m)} times`);
  const nums = (rs, kind) => (rs.specials && rs.specials[kind]) || {};

  /** Brace abilities: what a braced unit of that card does. */
  const BRACE = {
    parry: { name: "Parry", line: (rs) => { const sw = rs.switches || {}; return `When braced, hits back at ${sw.parryFirstOnly ? "the first melee attacker each turn" : "a melee attacker that hits it"}: ${+rs.parryPct > 0 ? `${fmt(rs.parryPct)}% of the attacker's Strength` : `${fmt(rs.parryDamage)} damage`}.`; } },
    dodgeDouble: { name: "Weave", line: () => "When braced, its Dodge doubles." },
    zone: { name: "Cover Fire", line: (rs) => { const m = markText(rs); return `When braced, projects Mark: ${m.charAt(0).toLowerCase() + m.slice(1)}`; } },
    fullStamina: { name: "Second Wind", line: () => "Its brace costs no Stamina next turn." },
    spike: { name: "Set Spear", line: (rs) => `When braced, deals ${fmt(rs.spikeDamage)} to an enemy that steps next to it.` },
    noSupport: { name: "Fend", line: () => "When braced, attackers get no Support against it." },
    // Brief 069 (v3.18): Hunker Down and Quick Draw; Trample from the HP left; Pursuit without damage
    hunker: { name: "Hunker Down", line: (rs) => `When braced, takes ${fmt(rs.game.hunkerReduction !== undefined ? rs.game.hunkerReduction : rs.game.braceReduction)} less from each hit instead of ${fmt(rs.game.braceReduction)}.` },
    quickDraw: { name: "Quick Draw", line: (rs) => { const c = Object.values(rs.cards || {}).find((x) => x.brace === "quickDraw"), r = c ? c.range : 3; return `When braced, shoots back at the first enemy each turn that hits it from ${r <= 2 ? "2" : r === 3 ? "2 or 3" : `2 to ${fmt(r)}`} hexes away: ${fmt(rs.game.quickDrawPct || 0)}% of its own Strength.`; } },
    trample: { name: "Trample", line: (rs) => (+rs.game.trampleHpPct > 0) ? `When braced, the first enemy to hit it from next to it each turn takes ${fmt(rs.game.trampleHpPct)}% of the HP it has left, then they swap hexes.` : `When braced, the first enemy to hit it in melee each turn takes ${fmt(rs.game.trampleDamagePct || 0)}% of its Strength, then they swap hexes.` },
    pursuit: { name: "Pursuit", line: (rs) => !(+rs.game.pursuitDamagePct > 0) ? `When braced, an enemy stepping away from it is Pursued: ${fmt(rs.game.pursuitStamina || 0)} Stamina down next turn.` : `When braced, an enemy stepping away from it takes ${fmt(rs.game.pursuitDamagePct || 0)}% of its Strength and is Pursued: ${fmt(rs.game.pursuitStamina || 0)} Stamina down next turn.` }
  };

  /** Specials (Brief 011, 5e): what each does, worded from the rule set's numbers. */
  const SPECIAL = {
    arcHit: { name: "Arc Hit", line: (rs) => {
      const n = nums(rs, "arcHit");
      // Brief 041 (v3.12): aimed at any hex next to it (not a flag hex), as long as an enemy is in the arc
      if (rs.switches && rs.switches.arcEmptyCentre) return `${n.mult === 1 ? "A normal hit" : `${times(n.mult)} a normal hit`} on every enemy in a 3-hex arc around any hex next to it (an enemy, an empty hex or one of yours, never a flag hex). Your units in the arc are never hit.`;
      return n.mult === 1 ? "A normal hit on every enemy in a 3-hex arc around its target." : `${times(n.mult)} a normal hit on every enemy in a 3-hex arc around its target.`;
    } },
    pickOff: { name: "Pick Off", line: (rs) => { const n = nums(rs, "pickOff"); return `${times(n.mult)} a normal hit, ${fmt((n.lessPerFriend || 0) * 100)}% less for each friend next to the target (never below ${n.floor === 1 ? "a normal hit" : `${fmt(n.floor)} times a normal hit`}).`; } },
    bullseye: { name: "Bullseye", line: (rs) => `${fmt(nums(rs, "bullseye").mult)} times a normal shot, ignoring Armor.` },
    arrowStorm: { name: "Arrow Storm", line: (rs) => { const n = nums(rs, "arrowStorm"); return `${n.mult === 2 ? "Twice" : fmt(n.mult) + " times"} a normal shot. Dodge doesn't count.`; } },
    skewer: { name: "Skewer", line: (rs) => {
      const n = nums(rs, "skewer"), hit = (m) => (m === 1 ? "a normal hit" : `${fmt(m)} times a normal hit`);
      if (n.first === 1 && n.behind === 1) return "A full hit on the enemy next to it and on the enemy behind that one.";
      const first = hit(n.first);   // Brief 068 (v3.17): 1.5 on the first, a normal hit behind
      return `${first.charAt(0).toUpperCase() + first.slice(1)} on the enemy next to it, and ${hit(n.behind)} on the enemy behind that one.`;
    } },
    charge: { name: "Charge", line: (rs) => {
      const g = rs.game;
      // Brief 055 (candidate D): the ride's own cost and the hexes the bonus counts, worded only on a rule set that sets them
      if (g.chargeRideCost != null || g.chargeCountHexes != null) {
        const cost = g.chargeRideCost != null && g.chargeRideCost !== 1 ? ` at ${g.chargeRideCost === 0.5 ? "half" : fmt(g.chargeRideCost) + " times"} a move's Stamina and Command` : "";
        const count = g.chargeCountHexes != null && g.chargeCountHexes < (g.chargeMaxHexes || 3) ? ` (up to ${fmt(g.chargeCountHexes)} hexes)` : "";
        return `Rides up to ${fmt(g.chargeMaxHexes || 3)} hexes in a straight line${cost}, then strikes an enemy next to it: +${fmt(g.chargePerHex || 0)} for each hex ridden${count}, +${fmt(g.chargeHeadOn || 0)} more head-on.`;
      }
      return `Rides up to ${fmt(g.chargeMaxHexes || 3)} hexes in a straight line, then strikes an enemy next to it: +${fmt(g.chargePerHex || 0)} for each hex ridden, +${fmt(g.chargeHeadOn || 0)} more head-on.`;
    } },
    breakaway: { name: "Breakaway", line: (rs) => (rs.switches && rs.switches.breakawayWeave   // Brief 060 (v3.15): the weave
      ? `Rides past up to ${fmt((rs.game.breakawayMaxTargets || 3) - 1)} enemies, hitting each once as it goes, then strikes a last one. A normal hit each.`
      : `Rides over up to ${fmt((rs.game.breakawayMaxTargets || 3) - 1)} enemies, hitting each once, then strikes a last one. A normal hit each.`) },
    javelin: { name: "Javelin", line: (rs) => { const n = nums(rs, "javelin"); return `Strikes ${fmt(n.minRange || 2)} or ${fmt(n.maxRange || 3)} hexes away in a straight line, ${n.mult === 2 ? "twice" : fmt(n.mult) + " times"} a normal hit. Over friends, never over enemies.`; } }
  };

  /** A brace ability's { name, text } on rule set `rs`, or null for a key this file doesn't have. */
  function brace(rs, key) { const a = BRACE[key]; return a ? { name: a.name, text: a.line(rs) } : null; }
  /** A special's { name, text } on rule set `rs`, or null. */
  function special(rs, key) { const a = SPECIAL[key]; return a ? { name: a.name, text: a.line(rs) } : null; }
  /** The name of card `code`'s special on rule set `rs` (the {special:<code>} token), or undefined when the card has
      none or the rule set has no specials. */
  function specialOfCard(rs, code) {
    const c = rs.cards && rs.cards[code];
    if (!c || !c.special || !(rs.switches && rs.switches.specials) || !SPECIAL[c.special]) return undefined;
    return SPECIAL[c.special].name;
  }

  const api = { BRACE, SPECIAL, brace, special, specialOfCard, markText };
  if (typeof module !== "undefined") module.exports = api; else root.GGAbilities = api;
})(this);
