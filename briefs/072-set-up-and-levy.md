# Brief 072 — Set-up, squad rules, Levy and Random's draws

| | |
|---|---|
| Game version | YY |
| Chat name | FF Build 072 Set-up and Levy |
| Lane | UI (with Rules, Bot and Lab) |
| Rule set | none: how squads are made is set-up, and the engine never sees it |
| Date | 27 Dec 2026 |
| Goal | A New game screen half as tall, squad rules in two clear choices, a shared-pool draft (Levy), and a Random that surprises |
| Branch | Any branch your session may push to, started from `brief/072-set-up-and-levy` |
| Flags | none |
| Waits on | 067, 071 |
| Order | After 067 (the bot's drafting values are measured on Brain 18), 071 and its follow-up 071-2 (same New game code). Before 073 (Veto and Trade) |

## Context
The Editor locked Game Laws 2.16 on 27 Dec 2026: every match has two set-up choices, Units and Squads. This is stage 1 of 2. Pictures are in `briefs/img/072`; where they differ from this text, the text wins (they show older unit numbers, the Veto and Trade tiles, and a "Fold" line that marks the phone's edge).

## Scope
In: New game, the squad rules sheet, the side sheets, Game settings, Levy, Random's three draws, the word Infantry, the bot's drafting, the lab readings.
Out: Veto and Trade (073: **no tile, not even greyed**), overtime, rounds and dice (still not built), desktop redesign (same column, centred), any engine rule, any unit number.

## What to build

### 1. Two choices in place of one
- **Units:** `open`, `light`, `heavy`, `foot`, `cavalry` (ids kept; `foot` is shown as Infantry). **Squads:** `pick`, `random`, `levy`. Defaults Open and Pick. Cavalry needs 9v9 or 13v13.
- One squad check still decides whether a squad may start (`squad.js`), and it checks the Units choice under every Squads choice.
- **Old data.** A kept set-up, saved match, watch link or job order with the single old rule reads as: `random` → Open + Random with the old draw; anything else → that Units choice + Pick. Old Random games replay exactly.
- **Record.** The match record, the link and the lab's game record carry `units`, `squads` and `draw`. For Random and Levy the link also carries both squads as card lists (`ln`, `ls`, as today), so a replay never depends on the draw or draft code.
- Rule sets with a Flagkeeper slot: Levy is greyed ("Needs a newer rule set") and Random uses Mild.

### 2. New game (picture 01, 02)
Top to bottom: Format; North; Swap ends; South; Moves first; Squad rules row; Game settings row; footer.
- **Side row:** name in the side's colour, Human or Bot, a 44 px gear button that opens that side's sheet.
- **Moves first:** label and the three buttons on one line. No help line.
- **Squad rules row:** small heading, then "Infantry · Random" and the two tile lines joined ("Units on foot only. Both squads drawn by chance."). Opens the sheet.
- **Game settings row:** rule set, bot, seed, then the draw when Squads is Random, then the hot-seat view when both sides are human: "Newest rules · Default bot · New seed · Normal draw". A setting that differs from the last game stays bold, the seed never. Not-built settings aren't listed.
- **Main button:** "Next: Lineup" (Pick with a human side), "Next: Levy" (Levy with a human side), else "Start match".
- The seed box, names, era, region, difficulty and personality leave this screen (below).

### 3. The sheets
All open from the bottom over a dimmed New game, with Done; tapping the dim or Escape closes them too. A choice applies at once.
- **Squad rules (03).** Title "Squad rules", at right "Same for both sides". Two groups with a gap between them and no line, three tiles a row, sixth place left empty in Units. Chosen tile dark. A greyed tile shows its reason in place of its line.

| Units | Line | Squads | Line |
|---|---|---|---|
| Open | Any unit in this format | Pick | Build your own squad |
| Light | Light units only | Random | Both squads drawn by chance |
| Heavy | Heavy units only | Levy | Take turns picking from one pool |
| Infantry | Units on foot only | | |
| Cavalry | Cavalry plus one unit on foot (greyed at 5v5 and 7v7: Needs 9v9 or 13v13) | | |

- **A side (04, 05).** Human: Name. Both: Era and Region; Bot also Difficulty and Personality, all under "Coming later" with the "Not built yet" tag.

### 4. Game settings (06, 07)
Match (rule set; **Random's draw** only while Squads is Random), Bot, Hot seat (only with two humans), Seed (New seed or Keep this seed, the seed, Copy, New), Coming later (overtime, rounds, dice; closed by default, opens on a tap).

Draw: Mild "Every type is equally likely." · Normal (default) "Some types come up more than others." · Wild "One type makes up most of the squad."

### 5. Random's draws
Each side draws from the types its Units choice allows, on its own seeded stream (the one Random uses now). Under Cavalry the one Infantry unit is drawn first. Only units that still fit are drawn, so a squad ends at most half a UC short.
- **Mild:** the draw on main today, limited to the allowed types. With Open it must give today's squad for the same seed.
- **Normal:** each match gives every allowed type random odds from an **exponential** draw (−ln of a uniform number), then each place is drawn by those odds. This matches the shares the Editor approved: the biggest type's share of UC has a middle value of 38% at 13v13 (half of squads 32 to 46%), 44% at 9v9, 43% at 7v7 and 40% at 5v5.
- **Wild:** one allowed type is picked evenly as the headline: 4 units at 5v5, 5 at 7v7; at 9v9 5 or 6 Infantry or 4 riders; at 13v13 7, 8 or 9 Infantry or 5 or 6 riders (evenly). If the headline is a rider, one Infantry unit comes next. The rest is drawn as in Normal from the **other** types. Under Cavalry the headline is a rider.
- If a finished squad has no Infantry, swap in one Infantry unit drawn evenly, as `legalise` does for UC.

### 6. Levy (08 to 12)
**The pool.** Drawn from the match seed on its own stream, so no dice roll changes. Worth exactly twice the cap in UC: 10, 14, 18 or 26. Every place is an even draw from the allowed types; the last places draw only what lands on the exact total. At least two Infantry; under Cavalry exactly two, drawn first, and the rest riders (13v13: 24 UC, 16 riders; at 9v9 16 UC doesn't divide by 1.5, so 10 riders and the pool is 17 UC, the one exception).

**The draft.** The coin toss is settled first, with the same result `startMatch` gives for that seed (a rematch's fresh toss is passed on, not tossed twice). Turns alternate, one unit at a time, the first mover first. A finished side is skipped.

**A side may not take:**
1. a unit that puts it over its cap;
2. the last Infantry unit while the other side has none;
3. a rider that leaves it no room for its own first Infantry unit.

**A side is finished** at its cap, when nothing left may be taken, or on "I'm good", which needs one Infantry unit in its squad. Leftovers go unused.

**The screen.** The whole screen fits 393 × 665 with no scrolling, at every format.
- **Top right:** format and Units ("7v7 · Infantry").
- **Two squad boxes**, North left. The side to pick is filled with its tint and reads "SOUTH PICKS"; a side that stopped early reads "NORTH IS GOOD". UC count, pips, then each unit taken as a small token. One height for the whole draft.
- **The bar, 56 px, always there** between the squads and the pool, so the pool never moves. It shows one of:
  - nothing tapped: "You move first, so you pick first." or "North took **Light Anti-Cavalry**.", then "Tap a unit to see its numbers." in grey;
  - a unit tapped: token, name, HP, Strength, Range if over 1, Move, and "1.5 UC" on a rider;
  - a locked unit tapped: "Heavy Anti-Cavalry is kept for North: it needs a unit on foot for its flag." or "Keep room for a unit on foot to hold your flag." or "Over your unit cap."
- **The pool:** "POOL" and "14 UC left", then groups two across, each type's units standing together over "4 Heavy Melee". A type with none left keeps its place, greyed at 0. A tapped group turns white with a dark edge, and one of its units steps forward in the picker's colour. A locked group carries the lock.
- **Sizes:** tokens 26 px, group rows about 90 px. With four rows of types, tokens about 22 px and rows about 70 px. Up to 4 tokens a row in a group, overlapping slightly on two rows; a third row or more shrinks that group's tokens to stay in its box.
- **Footer:** "I'm good" (greyed until it is allowed) and "Take Light Anti-Cavalry" ("Tap a unit to take" when none is). "I'm good" short of the cap needs a second tap within 4 seconds: "Tap I'm good again to stop at 6 of 7 UC."
- **Bot's turn:** about 0.6 s, then its unit moves to its box. Buttons are off meanwhile.
- **Hot seat:** no "look away" cover, since everything is open.
- **Both done (12):** both squads as chips with their UC, "Left in the pool", and "Start match". With no human side the draft isn't shown.
- **Back** drops the draft and returns to New game. The same seed deals the same pool.
- **Rematch:** Same lineups on replays both squads; off drafts again from the rematch's seed.

### 7. Infantry
"Foot unit" and "Foot only" become Infantry on every screen, in every reason from `squad.js` and in the primer's text, all at once. "Mounted units" becomes Cavalry in the same lines. "Units on foot" stays where it explains the word. The Lineup note reads "North · Units: Infantry."

## Bot minimum
**Pick:** no change. **Levy:** the bot drafts with a value for each unit type in each format, measured, never written by hand.

1. **Measure.** Job order `unit-values`, overnight, Units Open: Levy pools drafted by two random pickers, the default brain on both sides, 1,600 games a format (6,400). Fit each type's value (a logistic fit on how many more of each type a side has, with the first mover as its own term), with errors, by a script kept in `sims/lab`. Store the table beside the brain it was measured on.
2. **Pick.** The best value per UC still allowed, less a little for each copy already held, never one that would strand it short if another choice wouldn't. Among picks close to the best, choose by the seed.
3. **React.** One more term may weigh what the rival holds (such as Anti-Cavalry against riders). Ship it only if it beats the same drafter without it by more than 2 SE.
4. **"I'm good":** never while a unit fits.

**Pass, per format, 400 games:** the drafter beats a random one in at least 60% of decisive games, and its biggest type averages under half its UC. In a session probe (7v7, Infantry, Brain 17, v3.17) this method won 229 of 316 (72.5%). Don't reuse those values.

## Lab: is Levy fair to a side that ends short?
A side can end 1 UC short because only a rider is left. The Editor accepted this on three conditions. Report all three; **change nothing without him**.

Drafts only (no games), 10,000 a line: 9v9 and 13v13, Units Open, Light and Heavy; bot against bot, and bot against a random picker.
1. **How often:** a side ends 1 UC short in more than 1 draft in 10.
2. **How far:** any two squads end 1 UC or more apart with neither side stopping early.

Games, job order `levy-short`, overnight: 400 drafts a format, 9v9 and 13v13, Open, bot against bot, in which one side ended 1 UC short.

3. **How much it costs:** play each draft as it ended, then again on the same seed with one Infantry unit given to the short side, the type drawn evenly. The first run says how often the short side wins. The difference says how much of that is the missing UC, and not the squad it drafted.
   - **Raise it** if the short side wins under 40% of decisive games and the extra unit lifts it by more than 2 SE.

If any of the three is met, raise an `ASK` with the numbers. For 1 and 2 the fallback is ready: **one** spare Infantry unit in the pool. In 20,000 random drafts a line it cut "1 UC short" from about 16% to 4 to 5%; two spares did worse (9 to 11%, squads up to 1 UC apart). For 3 the Editor revisits the rule himself.

## Rules it touches
Tests:
- Every Units choice with every Squads choice in every format, 2,000 seeds each: every squad legal, with Infantry, over no cap; Random at most half a UC short, Levy at most 1.
- Mild + Open gives today's Random squad for the same seed. The Normal and Wild shares above.
- Levy: pool totals; the three "may not take" rules, each with a position that would break without it; a side never ends without Infantry, even with both sides trying to cause it; the same seed and picks give the same draft; the match's dice are the same with and without a draft.
- Old links, saved matches and kept set-ups open as before.
- Screen at 393 × 665: no scrolling on Levy at 13v13 with eight types, no label wraps, the pool doesn't move on a tap.
- No screen shows "foot unit", "Foot only" or "Mounted units".

## Primer
No new lesson: set-up isn't taught. Your first match maps to Heavy + Pick. Lesson text changes only where it says foot unit.

## Must not change
Every preset and brain plays and replays identically. The default squads, the Lineup screen's layout and the repairs of briefs 071 and 071-2 stay: a set bot squad clears when Units, Squads or the format changes, and under Pick each side's last squad is kept per format and Units choice, never loaded if it can't start (071-2's keys carry over; Random and Levy keep nothing).

## Checks before opening the pull request
- Every check in `README.md`; `regress_engine.js` hashes match; `sims/lab/board_check.js` passes on Random and Levy games.

## The Editor's hands-on check
1. New game fits one phone screen, or nearly. Is anything you use often now hidden?
2. Draft a 13v13 Levy against the bot. Does it feel like picking teams? Are the bot's picks sensible?
3. Start three Random games on Normal and one on Wild. Do they feel different?

## Report back
- The value table with errors, the drafter's results, and whether the rival term shipped.
- The three conditions, each with its number and "met" or "not met".
- New game's height at 393 px (1,582 before; drawn at 759).

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
