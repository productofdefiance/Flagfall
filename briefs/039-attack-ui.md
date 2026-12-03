# Brief 039 — Attack UI: every attack drawn on the field (Approved UI v10)

| | |
|---|---|
| Game version | **YY** (a real change to the screen), ZZ = 00. Size only; the number is counted at merge. `releases/039.json`: `"bump": "YY"`, `"rules": null`, `"brain": null`, `"ui": 10`. |
| Lane | UI |
| Rule set | none. No preset, no rule change, no brain change. Screen only: the replay hashes must equal the base's. |
| Date | 3 Dec 2026 |
| Goal | A new player can read every attack on the field: while aiming, the attacker's own line (a sword cut, a spear thrust, an arrow, a lance; gold for specials) runs from it to its target; when the attack plays, the line draws out, the damage floats up from the unit hit for about a second, reactions follow in order, and a unit moves only when the attack really moves it. |
| Branch | Any branch your session may push to, started from `brief/039-attack-ui` |
| Flags | none to close. Open new ones in `flags/039.md`. |
| Waits on | none |
| Order | **Can start now**, beside 012 (Cavalry). **Must merge before 012**: 012 syncs onto it and builds Cavalry's part (section 9) to frames 25 to 33. If 012 reaches its screens first, it waits or builds them plain and this brief adds them (the Editor, 27 Nov). |

## Context
The Editor, 21 and 27 Nov (Roadmap): the attack UI is simple, doesn't step on existing UI, helps new players get the hang of the game, and every number comes from the engine; it builds before Cavalry so the game feels incomplete for the least time. His picture, 27 Nov (chat FF UI v3.19.00 - Attack UI): "more graphic": a ranged attack traces a red path on the field and a hit shows −n over the unit hit. Then, over Rounds 1 to 5 (3 Dec):
- **One place for each fact.** Repeated information is kept to a minimum and is deliberate where it exists. Field = where things are and what moves; panel = the numbers before you confirm; the floating number = the result after; the key = why. A fact shows twice only when it is the same fact at two moments (parry in the panel before, floated after). Different jobs that look alike are fine: the Evade chip (the unit *can* Evade) and the blue Evade hexes (*where*) both stay.
- **No sentence in the dark pill** while aiming (it repeated the panel). After an attack the dark pill keeps **only the dice**.
- **The number shows about a second, then is gone** (no lingering trail or tag).
- **The attacker never leaves its hex** for an attack; the line does that work. A token moves only when the attack really moves it (a kill that takes the hex, Pick Off's step, Charge, Breakaway, Trample's swap, a move that is Pursued).
- **Each kind of unit has its own line**, the same for Light and Heavy (the token already shows role by shape and weight by fill): Melee a sword cut, Anti-Cavalry a spear thrust (Reach the same thrust, longer), Ranged an arrow, Cavalry a lance with no speed marks (speed marks say movement, so only Charge and Breakaway have them).
- **Specials** are gold versions of their unit's own line.
- **Hex names stay** between the HP bars on the attack sheet.

Design: UI Brainstorm 2 (https://claude.ai/artifact/5Cbd6Mbp2yQiovTHuYcJMr), **Attack UI** page, Rounds 1 to 5. **Approved by the Editor on 3 Dec 2026, 1:18 am ET**, and on the Approved UI canvas as page **v10** (33 frames; the "live" frames loop the animation). Pictures in `briefs/img/039/v10-01.png` to `v10-33.png` at 393 × 665 (a live frame is shown with every element drawn at once). **This brief overrides the pictures where they differ.** The Cavalry frames (25 to 33) put Cavalry's icons on foot tokens with made-up numbers: Cavalry doesn't exist until 012.

Rules that apply: Game Laws 1.12 (order of operations: hit, then reactions), 1.13 (what is shown is the true state), 3.6 (taking the hex after a kill), 4.9 and 6.17 (shots fly over units; Reach and Javelin follow straight lines, blocked as today), 6.3 (parry), 3.13 (set spear), 7.9 (symmetrical, elegant, clean). CLAUDE.md: everything shown is drawn from the engine's state; old matches replay identically.

## Scope
In: the attacker's line on the field while an attack, special or flag pull is previewed; the played attack (line draws, damage floats, reactions in order, real movement) for both sides, the human's and the bot's, hot-seat included; the dark pill keeping only the dice; desktop the same on its field; Cavalry's drawing helpers ready for 012 (section 9).
Out: any rule, preset, brain or engine behaviour change; match replay (its own later build); the learn-to-play primer; new icons beyond the two placeholders in section 8; overtime dividers; tablet layouts; sound.

## What to build

### 1. Where it draws, and from what
1. Everything draws in a new overlay layer on top of the field's units (inside the field's SVG, above tokens and rings, under the field buttons), so lines and numbers pan and zoom with the field. All sizes below are in **field units**: the field's SVG coordinates, where a hex is 60 wide and a token's radius is 18.6.
2. **Every number from the engine.** Preview lines come from the same options the board already reads (`E.options`: attacks, specials and their hits; routes from `E.route`). The played attack comes from the action's own entry in the match log's display-only event list (`st.events`, brief 018 §10.8: damage `dmg`, die `die`, `parry`, `take`, special `hits`, a move's `path` and stop reasons) and the before/after unit snapshot it keeps. If a fact the animation needs is missing (for example the set spear damage on a move), add it to that display-only list: nothing hashed, saved or read by the rules or brains may change, and the replay hashes must match.
3. **Kind of unit → line**, read from the unit's card role: Melee (HM, LM) **cut**; Anti-Cavalry (HA, LA) **thrust**; Ranged (HR, LR) **arrow**; Cavalry (HC, LC) **lance**. One lookup in `ui.js` (tested), so a new unit only needs its role.
4. Colours: attacks red `var(--attack)` `#c62828`; specials gold `var(--specialRange)` `#d9a514`; every line, shape and pill carries a white edge (underlay 3 units wider than the stroke; fills a 1.6 to 2.4 white outline) so it reads on red and green tokens alike.

### 2. The four lines (frames 01 to 11)
Each line starts at the attacker's edge and ends in the target. Geometry (field units; u = the unit vector attacker → target, n = u turned 90°):
1. **Cut (Melee, frames 01–02).** A lead stroke 3 wide from 15 past the attacker's centre to 16 short of the slash; then a filled crescent laid across the target: centre 2 short of the target's centre, tips ±20 along n and 7 back along u, outer bow 9 forward, inner bow 1 forward; white edge 2.4.
2. **Thrust (Anti-Cavalry, next to or Reach, frames 03–06).** A shaft 3 wide from 15 past the attacker's centre to the spearhead; a leaf-shaped spearhead 20 long, 13 wide at 8 from its base, its tip 5 short of the target's centre; white edge 2.2. Reach is the same thrust, longer, across the empty hex.
3. **Arrow (Ranged, frames 07–08).** A curve over everything: a quadratic arc whose bulge is 0.28 × the distance, always to the same side of the line of fire for a given pair of hexes; drawn from 15% to 86% along it, 2.4 wide; a notched arrowhead (13 long, 12 wide) at the target end; fletching at the bow end (four short strokes, 1.8 wide on a white 4).
4. **Lance (Cavalry, frames 09–10).** A shaft 4.4 wide from 8 past the rider's centre; a narrow point 24 long and 9 wide, its tip 3 short of the target's centre; white edge 2.2. **No speed marks and no second shape near the rider** (the Editor, 3 Dec).
5. **Flag pull** (not drawn; the Editor reviews it at hands-on): the puller's own line to the flag hex, the number floating over the flag pill.

### 3. Aiming: the line in the preview (frames 01, 03, 05, 07, 09)
1. While an attack, Reach, special or flag pull preview is open (the sheet is up), the attacker's line is drawn **complete and still**, with today's target ring, the stand marker, Evade hexes and badges unchanged. Tapping another target redraws it at once. Closing the sheet removes it.
2. **The dark pill shows nothing new** while aiming. No sentence of any kind.
3. The attack sheet is unchanged (hex names between the HP bars and the Evade chip stay).

### 4. Playing it: the beats (frames 02, 04, 06, 08, 10, 11)
When an attack, special or pull is applied (by the human, the bot or the other hot-seat player), it plays in beats measured from the moment it is applied:
1. **Beat 1, the strike (0 to 0.35 s):** the line draws out from the attacker to the target (stroke drawn along its length, linear); a shape at the end (slash, spearhead, arrowhead, point, blade) appears when the stroke reaches it.
2. **The hit (at 0.35 s):** a burst on the unit hit (8 short rays at 45°, from 24 to 31 from its centre, 2.6 wide, red or gold), shown for 0.35 s; the **number floats** (section 5); the token's HP number changes to the new value at the same moment, never before.
3. **Beat 2, reactions and movement (at 0.8 s):** in Laws 1.12's order, each on its own unit: parry (frame 11), set spear, Trample (section 9), a kill's step into the hex, Pick Off's step. Each has its own burst and number, and its HP change lands with it.
4. **Gone:** lines and numbers hold until 1.4 s, then fade out over 0.3 s; gone by 1.7 s. The final state is exactly the engine's state.
5. **Movement is real or absent.** A token never lunges or nudges. A token moves only when the engine moved it: the step into a hex after a kill (Game Laws 3.6), Pick Off's step, Charge and Breakaway's rides, Trample's swap, an Evade, a move. A move slides hex to hex along its route at 0.12 s a hex, linear.
6. **A kill (frame 12):** the number reads "−9 · OUT" in an ink pill (`#1f2421`, white text); the token fades to 25% over 0.3 s at the hit and leaves the field when the beats end.
7. **Specials** have no dice: their numbers carry the gold edge and bolt (section 5).
8. **Input is never blocked.** A tap anywhere while beats are playing finishes them at once (everything jumps to the end state) and then does what the tap does. Undo, End unit and End turn work as today. *(Judgement call, not drawn; flag it if it fights anything.)*
9. **The bot and the other player.** Every action the bot plays animates the same way. The bot's next action starts only when the current beats have ended; the bot's existing pauses (`pauseMs`, the 420 ms after each action) run alongside the beats, not after them, so a bot turn grows by at most the part of 1.7 s that its pauses don't already cover. Before an opponent's attack plays, the field already scrolls to the acting unit (`revealHex`); if the target is out of view, scroll so both are in view first.
10. **Reduced motion** (the phone asks for less motion): no drawing along, no sliding, no fading: the finished line and number show still for 1 s, then go; moved tokens jump.
11. Two attacks never play at once: an action applied while beats play (a fast tap, Undo) finishes the old beats first.

### 5. The floating number (all live frames)
1. A pill centred 36 above the unit's centre (or 38 below it when above would sit on another unit that is part of the same action, as Trample's in frame 30): height 23, fully rounded, red `#c62828` fill, white text "−6" in IBM Plex Sans 700 at 14, white edge 1.6; minimum width 30, padded 8 each side.
2. It appears at the hit, rises 7 units by 1.2 s with a soft ease-out, and fades with the line.
3. Numbers show as the engine rounds them for display, with a minus sign `−` (U+2212): "−6", "−4.5", "−16".
4. **A reaction's number carries its icon** on the left (the board's 24-grid icons at 0.55 scale, white): parry (crossed swords, frame 11), set spear, Trample's swap, Pursuit (section 8). No words in these pills.
5. **A special's number** has a 2.2 gold edge (`#d9a514`) and the bolt icon on the left.
6. A kill: "−9 · OUT" (section 4.6).

### 6. The dark pill after an attack
Today `act()` toasts "Dice 7 → 6 damage" (or "→ 4 pulled"). Now the damage is on the field, so it toasts **only the dice: "Dice 7"** (or "Die 4" on a single die), for a pull too. Everything else about the toast is unchanged.

### 7. The specials, in gold (frames 13 to 24)
Each is a gold version of its unit's own line, drawn in the preview and played in beats as section 4:
1. **Arc Hit (frames 13–14):** one long gold **blade** swept round the attacker through every target: on a circle centred on the attacker with radius = the distance to the targets, running 0.42 rad past the outermost targets at each end; up to 13 wide (62% outside the circle, 38% inside), tapering to **sharp points at both ends** like the cut (white edge 2.4, mitred). In beat 1 a 2-wide guide arc draws along the circle, then the blade appears. Every target's number floats at the hit.
2. **Pick Off (frames 15–16):** a gold cut. On a kill, the unit steps into the hex in beat 2 (as any melee kill).
3. **Bullseye (frames 17–18):** one gold arrow.
4. **Arrow Storm (frames 19–20):** three gold arrows that **start at the same point and end at the same point**, apart only in the middle: bulges −0.2, 0 and +0.2 × the distance (the middle one straight); three heads at the same tip. One number floats (it is one hit).
5. **Skewer (frames 21–22):** one gold thrust from the attacker **through the first target** with its spearhead in the second. Both numbers float at the hit.
6. **Javelin (frames 23–24): straight**, along its straight line (it never curves: it is blocked by enemies, Laws 6.17). The spear has left the hand: a gap of 24 from the thrower's centre, a dotted gold trail 2.4 wide (dashes about 5% of the length, gaps 4.5%), then the spear: a shaft 3 wide about 18 long and a leaf head 19 long and 14 wide, its tip 4 short of the target's centre.
7. The special sheet (026's gold row sheet) is unchanged.

### 8. Two placeholder icons
Trample's swap and Pursuit need icons before the icon set covers Cavalry (the icon set waits for Cavalry, UI tab). Use these in the board's icon style (24 grid, 1.9 stroke, round ends) and name them so they're easy to replace: **swap** `M4 8h15l-4-4` + `M20 16H5l4 4`; **pursuit** `M3 12h13` + `M12 7l5 5-5 5` + `M20 6v12`. Build both now (section 9 uses them) even though only 012 shows them.

### 9. Cavalry: built by 012 to frames 25 to 33 (build the helpers here, wire them in 012)
This brief builds the drawing for each of these, callable with hexes and numbers, and tests it with a fixed set-up; 012 calls them from its engine's facts and checks them against these frames with real numbers.
1. **Charge (frames 25–26).** Aiming: the ride as a dashed gold line (dash 7, gap 5, 2.6 wide) through the hexes ridden; a gold disc (radius 9.5, ink number 11.5 bold) on each ridden hex counting 1 to 3; a gold "HEAD-ON" tag (gold pill, ink text 10.5 bold) beside the last segment when the strike is head-on; the gold lance from the last hex into the target. The gold sheet shows the multiplier as 026 does ("10 ×2.25"). Played: **speed marks** behind the rider (three strokes 9, 13 and 9 long, 8 apart, starting 24 behind its centre, gold on white), the rider **slides along the line** over the first 0.7 s, then the gold lance strikes (beat 2 timing), the number floats.
2. **Breakaway (frames 27–28).** Aiming: the route dashed in gold through every hex to the end hex (dashed gold outline on the end hex); a gold ring and count disc (1, 2) on each enemy ridden over; today's red ring on the final target; the gold lance from the end hex to it. Played: speed marks, the rider slides along the route over 0.7 s; **each enemy ridden over floats its number as the rider passes it**; then the gold lance on the final target and its number; then Evade as today.
3. **Trample (frames 29–30).** Aiming: the attacker's own line (a cut in the frame); on the field, today's "where you'll stand" marker on the swap hex (a dashed red hex outline) and a red **swap** badge, icon only, at its top left (017's badge rule: top left = hurts you); in the sheet, "2.5" in red with the swap icon in the defender's modifier row, in the slot where Parry's number shows for a Heavy Melee. Played: the hit (beat 1), then in beat 2 **both tokens swap hexes** (slide 0.35 s) and −2.5 floats on the attacker with the swap icon, below its token.
4. **Pursuit (frames 31–33).** Move preview: a red **pursuit** badge, icon only, at the top left of the hex where contact breaks; the move row carries the chip "Pursued −1.5" (red, as the set spear chip). Played: the unit moves; as it leaves contact the braced Light Cavalry's lance (red) strikes it and **−1.5 floats with the pursuit icon, no word** (the Editor, 3 Dec: "Pursued" is too long for the pill). Afterwards, until that unit's next turn starts, its unit bar shows the chip **"Pursued"** (red) when it is tapped.
5. Anti-Cavalry halving Cavalry's Armor needs nothing new: the sheet's changed-number rule already shows it struck ("−3" → "−1.5"); the key's line is 012's.

### 10. Desktop
The same field graphics, the same beats, the same dark pill change, in desktop's own layout. No separate frames (the Editor, 3 Dec). Trample's number (012) goes in desktop's modifier list the way Parry's does.

## Rules it touches
Each becomes a test where the screen can test it:
- 1.12 order: the hit lands before any reaction; a reaction's number never shows before the hit's.
- 1.13 true state: after the beats the field equals the engine's state (HP numbers, positions, removed units); the HP number never changes before its hit.
- 3.6 taking the hex: a melee kill slides the attacker in; a ranged or Reach kill does not move it.
- 4.9 and 6.17 line shapes: shots are arcs; Reach and Javelin are straight.
- 6.3 parry and 3.13 set spear: their numbers float on the right unit with their icons.
- The dark pill: "Dice 7", never the damage.

## Bot minimum
n/a: no rule, unit or action changes; the bot chooses exactly as before. The Report shows the bot's turns animate and that bot games in the lab are untouched (the lab never loads the screen).

## Must not change
- Every preset plays and replays identically; the replay hashes equal the base's (a screen-only build gets no release run).
- `engine.js` rules, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`: unchanged (the only allowed engine touch is the display-only event list, section 1.2).
- The attack sheet, special sheet, key, unit bar, buttons and Evade hexes look as they do today, apart from what section 9 adds for 012.
- Saved matches load and continue identically.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes equal the base's for every rule set.
- Tests (each with its `// @test` line): the role → line lookup for all eight cards; the toast text ("Dice 7", "Die 4"); the float text formats ("−6", "−4.5", "−9 · OUT"); that a tap during beats finishes them and the final field equals the engine's state; the reduced-motion path; that a bot turn's next action waits for the beats.
- Screenshots at 393 × 665 beside frames 01 to 24 for: a cut, a thrust, a Reach thrust, an arrow, a kill, a parry, and each of the six specials, at aiming and at the hit; and the section 9 helpers drawn with the frames' hexes (25 to 33).
- On the live build, a full match against the bot on a phone-size window: no attack draws twice, none is skipped, nothing lingers after 1.7 s.

## The Editor's hands-on check
On your phone, a 7v7 game against the bot:
1. Aim with each kind of unit: its own line shows while the sheet is up.
2. Attack: the line draws, the number floats up and is gone in about a second; the dark pill says only the dice.
3. Watch the bot's turn: its attacks play the same way and don't feel slow.
4. Tap during an attack: it finishes at once.
5. Fire a special, get a kill, get parried.
6. Look at a flag pull (not drawn: say if it's right).

## Report back
Beyond the standard items: the time a bot turn takes before and after on the same seed (7v7, Brain 8), the judgement calls (tap to finish, scrolling to show an opponent's attack, the flag pull) and anything in the event list that had to be added.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
