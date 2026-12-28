# Changelog

Newest first. One entry per build, written for the Editor: what a player notices first, then what changed under the hood. Version numbers are counted from merge order when main is published (Brief 031).

## Game versions

| Game version | Rule set (newest) | Default brain | UI | Build |
|---|---|---|---|---|
| v4.14.00 | v3.18 | brain17 | v16 | 60 |
| v4.13.02 | v3.17 | brain17 | v16 | 59 |
| v4.13.01 | v3.17 | brain17 | v16 | 58 |
| v4.13.00 | v3.17 | brain17 | v16 | 57 |
| v4.12.00 | v3.16 | brain17 | v16 | 56 |
| v4.11.02 | v3.15 | brain17 | v16 | 55 |
| v4.11.01 | v3.15 | brain17 | v15 | 54 |
| v4.11.00 | v3.15 | brain17 | v15 | 53 |
| v4.10.01 | v3.15 | brain17 | v15 | 52 |
| v4.10.00 | v3.15 | brain17 | v15 | 51 |
| v4.09.00 | v3.14 | brain16 | v14 | 50 |
| v4.08.01 | v3.14 | brain15 | v14 | 49 |
| v4.08.00 | v3.14 | brain15 | v14 | 48 |
| v4.07.00 | v3.14 | brain15 | v14 | 47 |
| v4.06.01 | v3.14 | brain13 | v14 | 46 |
| v4.06.00 | v3.14 | brain13 | v14 | 45 |
| v4.05.00 | v3.14 | brain13 | v13 | 44 |
| v4.04.01 | v3.13 | brain13 | v13 | 43 |
| v4.04.00 | v3.13 | brain13 | v12 | 42 |
| v4.03.00 | v3.12 | brain12 | v12 | 41 |
| v4.02.00 | v3.12 | brain12 | v10 | 40 |
| v4.01.02 | v3.12 | brain11 | v10 | 39 |
| v4.01.01 | v3.12 | brain11 | v10 | 38 |
| v4.01.00 | v3.12 | brain11 | v10 | 37 |
| v4.00.02 | v3.11 | brain11 | v10 | 36 |
| v4.00.01 | v3.11 | brain11 | v10 | 35 |
| v4.00.00 | v3.11 | brain11 | v10 | 34 |
| v3.25.00 | v3.10 | brain11 | v10 | 33 |
| v3.24.00 | v3.10 | brain10 | v10 | 32 |
| v3.23.00 | v3.10 | brain10 | v9 | 31 |
| v3.22.01 | v3.10 | Brain 8 | v9 | 30 |
| v3.22.00 | v3.10 | Brain 8 | v9 | 29 |
| v3.21.00 | v3.10 | Brain 8 | v8 | 28 |
| v3.20.02 | v3.10 | Brain 8 | v7 | 27 |
| v3.20.01 | v3.10 | Brain 8 | v7 | 26 |
| v3.20.00 | v3.10 | Brain 8 | v7 | 25 |
| v3.19.00 | v3.10 | Brain 8 | v6 + v5 + v4 | 24 |
| v3.18.00 | v3.9 | Brain 8 | v6 + v5 + v4 | 23 |
| v3.17.00 | v3.9 | Brain 8 | v5 + v4 | 22 |
| v3.16.00 | v3.9 | Brain 8 | v5 + v4 | 21 |
| v3.15.00 | v3.9 | Brain 8 | v5 | 20 |
| v3.14.01 | v3.9 | Brain 5 | v5 | 19 |
| v3.14.00 | v3.9 | Brain 5 | v5 | 18 |
| v3.13.00 | v3.9 | Brain 5 | v3 | 17 |
| v3.12.00 | v3.8 | Brain 5 | v2 | 16 |
| v3.11.00 | v3.7 | Brain 5 | v2 | 15 |
| v3.10.00 | v3.7 | Brain 5 | v2 | 14 |
| v3.09.01 | v3.6 | Brain 5 | v2 | 13 |
| v3.09.00 | v3.6 | Brain 5 | v2 | 12 |
| v3.08.00 | v3.5 | Brain 5 | v2 | 11 |
| v3.07.00 | v3.4 | Brain 5 | v2 | 10 |
| v3.06.00 | v3.4 | Brain 5 | v2 | 9 |
| v3.05.02 | v3.4 | Brain 5 | v1 | 8 |
| v3.05.01 | v3.4 | Brain 5 | v1 | 7 |
| v3.05.00 | v3.4 | Brain 5 | v1 | 6 |
| v3.04.00 | v3.4 | Kit D | v1 | 5 |

## v4.14.00 · Build 60 — Brief 069 · Four brace benefits (2026-12-28)

**What the Editor will notice**
- **New rule set v3.18, the new-game default.** Four units get more from bracing, each in its own way. v3.17 and older play exactly as before.
- **Heavy Ranged: Hunker Down** (was Cover Fire). Braced, it takes 4 less from each hit instead of 2. It no longer stops enemies that walk past it.
- **Light Ranged: Quick Draw** (was Second Wind). Braced, it shoots back for 2 at the first enemy each turn that hits it from 2 or 3 hexes away. Its brace now costs 1 Stamina next turn, like everyone's.
- **Heavy Cavalry: Trample** now deals 15% of the HP it has left after the hit, so a fresh one tramples harder than a wounded one. Any attack from next to it sets it off, a Ranged unit's shot included.
- **Light Cavalry: Pursuit** deals no damage now. The enemy that steps away still starts its next turn 1 Stamina down.
- The attack sheet shows Quick Draw's number, and now Trample's too, in red beside Armor and Brace, before you pull it up.
- The computer opponent (Brain 17) braces a Light Ranged only when it pays: an enemy could shoot it and not remove it, no melee enemy could reach it, and it has no shot of its own to give up. Not at 5v5.
- **Tap a warm enemy rider and you see its real reach.** The purple range for Charge and Breakaway now covers its whole next turn, a move first included, and counts the Stamina it will have then. It used to stop short. The range is one line round the edge now, not a mark in every hex.

## v4.13.02 · Build 59 — Brief 071-2 · Squad memory (2026-12-28)

**What the Editor will notice**
- **Your squad is remembered per squad rule.** Your Heavy squad comes back under Heavy only, your Open squad under Open, for each format and side. The Lineup screen always opens on a squad you can start: if the one kept isn't allowed, you get the default for that rule.
- **An unfinished squad is kept.** Change units, then go back, go Home or close the app: your changes are there when you return. Clear everything and leave, and you get the default next time. A squad that breaks the rule isn't kept; the one before it stays.
- A rematch's Lineup screen changes your kept squads only once the rematch starts.
- The note under the title reads "Kept from last time."
- Reset in Game settings, or a rule set without Cavalry, now moves Cavalry only to Open when it moves the format to 7v7 (F071-1).

**Under the hood**
- Screen only: no rule, unit or bot changed. Squads kept before this build count as Open's.
- New test: `test_squadmemory.js`.

## v4.13.01 · Build 58 — Brief 071 · Small UI batch (2026-12-27)

**What the Editor will notice**
- **Breakaway takes its targets in any order** (rule sets v3.15 on). Tap the enemies you want hit; the board finds a ride that hits them all. It keeps your order when that works, then keeps your last tap as the strike, and only then strikes another of them. The red ring, the lance, the numbers and the sheet follow the ride it found, so check the ring: the strike isn't always the last enemy you tapped.
- A hex you tap keeps its place in the ride, and one tapped right after an enemy still chooses the side that enemy is hit from. Undo takes off your last tap and works the ride out again.
- **A squad set for the bot goes when you change the format or the squad rule.** Mirror, then Random, no longer leaves the bot with your squad.
- **Units you have placed but not confirmed are kept** through the rematch's Lineup screen and a reload, on this phone only.
- **The rematch sheet closes when you leave the match screen.** Rematch, Home, Continue: no sheet, and the bot plays on.

**Under the hood**
- Screen only: no rule, unit or bot changed, and every match replays as before.
- `test_weave_fuzz.js` now taps through the board's own code instead of a copy of it.

## v4.13.00 · Build 57 — Brief 068 · Skewer at 1.5 times (2026-12-26)

**What the Editor will notice**
- **New rule set v3.17, the new-game default.** Heavy Anti-Cavalry's **Skewer** now hits the enemy next to it for **1.5 times a normal hit** (was a normal hit). An enemy right behind that one still takes a normal hit. v3.16 and older play exactly as before.
- **The unit card says so:** "1.5 times a normal hit on the enemy next to it, and a normal hit on the enemy behind that one."
- With two enemies in line, the special's sheet reads "×1.5 / ×1" and shows each one's exact damage.
- The computer opponent (Brain 17, unchanged) reads the new number for its own Skewers and for yours. The default squads are unchanged.

## No game version · Build 56 — Brief 065-3 · Trades (2026-12-26)

A tooling build: every match report now shows the trades in one table, under the scorecard. Nothing a player sees changes.

**What the Editor will notice**
- One row a trade: the units and HP each side lost, with the turn in the middle. You are on the left, the bot on the right.
- Trades that share a hit are one row, so nobody's loss appears twice.
- A line under the table names every unit lost outside a trade.
- The exam counts a unit left in a warm special's reach after dealing damage as `traded`, not as failed.

**Under the hood**
- `sims/moments/trades.js`, printed by `report.js` and saved by `--json`; it reads the same hits as the scorecard.

## No game version · Build 56 — Brief 065-4 · Unit scorecard (2026-12-26)

A tooling build: every match report now opens with a cricket-style scorecard for each side. Nothing a player sees changes.

**What the Editor will notice**
- One table a side, the winner's first: when each unit fell and to whom, the damage it took, the damage it dealt and its kills.
- A star marks a unit that fired its special; ⚑ marks the unit that held the flag longest.
- One side's damage taken, flag included, always equals the other side's damage dealt.

**Under the hood**
- `sims/moments/scorecard.js`, printed by `report.js` and saved by `--json` with exact numbers.
- `test_checks.js` checks it on made-up positions and on every match in the exam's bank.

## No game version · Build 56 — Brief 070-2 · Lab Queue (2026-12-26)

A merge can no longer push a night's tests out of the lab's queue, and lab runs together leave 2 machines free. Nothing in the game changes.

**What the Editor will notice**
- A build that merges while the night is waiting doesn't cost the night: both run, in order.
- With two lab runs going at night, a merge still finds a free machine. The later run starts smaller and speeds up after its first part.

**Under the hood**
- `lab.yml`: `queue: max` on the lab's queue; every run on main now works from main as it is when the run starts.
- `sims/lab/queue_now.js` works out what is left to play: main's queue, less what open results pull requests have already played. A run with nothing left ends without taking playing machines.
- `capacity.js`: a night or rush share also leaves out the machines other lab runs use, never going below 2; if that made it smaller, the run plays in two waves and the second chooses its share afresh.
- `release_files.js`: a failed release run that is both on main and in a results pull request read a moment earlier counts as one attempt.

## No game version · Build 56 — Brief 070 · Night Publish (2026-12-26)

The night moves to 2 am to 10 am ET and starts the lab every time, and a merged version goes live within minutes. Nothing in the game changes.

**What the Editor will notice**
- The lab plays its queue between 2 am and 10 am ET. Until now it only did when GitHub's own late schedule started the night, never when the status board did.
- A merge followed closely by a docs or tooling merge still goes live (on 25 Dec one waited hours).
- A new version reaches the live site before the lab takes the machines and before the status page or a preview updates (on 26 Dec one took 29 minutes).
- The board says "didn't start tonight" from 5 am ET, 3 hours after the window opens.

**Under the hood**
- `capacity.json`: the new hours, `nightReserve` (night and rush runs leave 2 of 20 machines free) and `nightMissedAfterHours`. The tests read the hours from it.
- `night-checks.yml`: starts at 07:07, 07:37 and 08:37 UTC; a last job, `start the lab`, starts `lab.yml` with its new `night` input. The lab no longer listens for the night checks. A night run again because its tests hit their limit doesn't start the lab twice (`night_once.js --lab`).
- `night_once.js`: the night the clocks go forward has no 2 am; it now begins at 3 am instead of being taken for the night before.
- `play-links.yml`: main's publish stops only when a newer merge gets a publish of its own; main has its own queue, and each pull request has one.
- `tools/pages-deploy.js` asks GitHub whether main's newest version is live. Previews and the status page hold their push for up to 10 minutes; a merge's lab run waits up to 20. If GitHub can't say, everything goes ahead.
- `status-board.yml`: a page that couldn't be published is published by the next run, even if the board says the same.

## No game version · Build 56 — Brief 065-2 · Match moments, less noise (2026-12-26)

A tooling build: three of the match checks now flag far fewer moments, and lose few of the real ones. Nothing a player sees changes.

**What the Editor will notice**
- "In a warm special's reach" now means the warm specials could remove the unit together, by the game's own damage. It flags about 5 moments a match instead of 18.
- "Wounded and in reach" now means the unit could have been safe at no cost. It flags about one every two matches instead of six a match.
- "Missed kill" flags the same moments, but marks two that are often right: the unit removed someone else, or it was holding its flag.
- The report counts apart what it leaves out, and lists the units a warm special removed without a warning.

**Under the hood**
- `chances.js`: `specialDamage` asks the engine for the most a charged special could do to each enemy, from every hex it can move to.
- `warm_reach`, `wounded_reach` and `missed_kill` are version 2; `idle`, `luck` and `lone_holder` find what they found.
- The exam's 40 positions are picked again with the new versions; the 13 certain missed kills are the same ones.
- `report.js --all` lists what `wounded_reach` leaves out.

## No game version · Build 56 — Brief 065 · Match moments (2026-12-26)

A tooling build: one command turns a match record into a turn-by-turn story and a list of flagged moments, and an exam plays a brain through saved ones. Nothing a player sees changes.

**What the Editor will notice**
- A copied match record can be read by a script instead of by hand: every side-turn's actions, damage, removals and unused Command, then the moments worth a look.
- Six checks flag moments: a missed kill, a unit left in a warm special's reach, a wounded unit left where it could be removed, a unit doing nothing, unlikely dice, and a last unit's care of its flag.
- Every moment has an address that opens the match at that exact point, ready for later work such as replays and puzzles.
- The exam gives a new brain 40 saved positions and says which it now handles differently. It reports, it never blocks a build.
- Human match records are private from now on: none is kept in this repository. The old summary of recorded matches is gone from it (Match 3's move log stays; a test uses it).

**Under the hood**
- `sims/moments/`: `core.js` (replay, addresses, playing on), `checks/`, `report.js`, `exam.js`, `bank.js` and 40 positions from computer-only matches. `sims/moments/README.md` says how to use them.
- `measures.js`: the "who stands in reach of a warm special" part of `specialsafety` is now a function both tools call; its numbers are the same.
- `tools/run-tests.js` also finds tests in `sims/moments/`.

## v4.12.00 · Build 56 — Brief 055 · Cavalry lab (2026-12-26)

**What the Editor will notice**
- **New rule set v3.16, the new-game default.** Riders count **1.5 UC** each (was 2), so a squad fits more of them: the default 9v9 squad gains a Light Melee and the 13v13 squad a second Heavy Ranged. **Heavy Cavalry has 28 HP** (was 25), so two Bullseyes no longer remove a full-health one. **Charge rides further and cheaper:** up to 4 hexes in a straight line at half a move's Stamina and Command a hex, its bonus counting up to 3 of them (the top multiplier stays ×2.25). The Javelin is unchanged (twice a normal hit). v3.15 and older play exactly as before.
- **Half UC on screen:** a rider's card shows "1.5 UC", the Lineup counter reads e.g. "8.5/9" with half a pip filled, and a squad may stand half a UC under its cap.
- **No more needless short-squad warning.** When a squad is under its cap but no unit the squad rule allows still fits (an odd number of riders, half a UC short), Start match (or Done, or Next) starts on the first tap. A squad with room for another unit still warns, on every rule set.
- The Charge ability line on v3.16 names the ride's cost and the 3 hexes counted.
- The computer opponent reads riders at 1.5 UC when it picks a squad and values a kill, and reads a warmed Charge's longer reach (its own and the enemy's).
- The lab's five trial rule sets (v3.15-055A to D) are off the Rules lists; their watch links and saved matches still open and replay. The lab gains a damage-by-unit-type measure (`card_damage`).

## v4.11.02 · Build 55 — Brief 066 · Reload dot (2026-12-26)

You can see at a glance which Heavy Ranged can't attack, and the board no longer draws a range it can't use. No rule or bot changes; every match plays and replays as before.

**What the Editor will notice**
- A red dot with a white edge at the top right of every unit that Reload is stopping, on both sides, at every zoom, with no tap needed. No dot: Reload isn't stopping it. A unit that has just attacked gets its dot when its side's turn ends.
- Tap an enemy that has just attacked: its moves still show, but no range and no sight marks, and the unit bar says **Can't attack next turn**.
- Tap your own reloading unit: its moves show, its range doesn't.
- The key has a **Reloading** row for each unit with a dot, saying which turn it misses.

**Under the hood**
- `field.js`: the dots (`.reloaddot`) are drawn over tokens, rings and sight marks from `status().reloading`; `cantAttackNext` decides the tapped enemy's preview. `overlay.js`: a dot moves and fades with its token while an action plays. `bars.js`, `sheets.js`: the words and the key row.
- New test `test_reloaddot.js` (44 checks); screenshots by `sims/shots_066.js`.

## v4.11.01 · Build 54 — Brief 064-2 · Mirror and the bot's lineup box (2026-12-26)

Mirror moves to the bot's lineup, and the bot box on your Lineup screen now shows the squad the bot will field. No rule or bot changes; every match plays and replays as before.

**What the Editor will notice**
- Your own Lineup screen is back to two buttons: **Clear** (it was Reset; it still empties your squad) and Start match.
- Below your units, the bot's box always shows the squad it will field: its own choice (now visible before the match) or the one you set.
- Tap anywhere on the box to pick or edit North's squad (the › shows it opens).
- One button at its top right: **Mirror** while the bot chooses its own (it copies your squad, Flagkeeper included: "North lineup now matches yours."), **Reset** once set (the bot's own squad comes back).
- The bot's lineup screen reads **Clear · Mirror · Done**. Clear empties it; Reset (on the box) always means "back to the bot's own squad".
- Mirror is greyed until your own squad is legal; tapping it says why ("Pick your own units first." or the squad rule's reason).

**Under the hood**
- `lineup.js`: the bot box draws the fielded squad from `App.botPicks` or `botOwnPick` (drawn exactly as Start match draws it, also used to open the bot's screen); the whole box is a button, › after the title, the corner button pinned top right beside the title and UC line; (`botpick-open` / `botpick-edit`, Enter and Space too) with one corner button; `boxMirror`, `boxReset` (a Reset within 0.6 s of a Mirror is ignored); the bot screen's Mirror copies `App.picks[App.botReturn]` into `App.botEdit`.
- `taps.js`: `botpick-mirror`, `botpick-reset`; `lineup-reset` (the Clear button) empties the squad on your screen and on the bot's.
- `test_quickfeatures.js` (96 checks); `test_gamestart.js` and `test_rematch.js` updated for the tappable box and the Clear label.

## No game version · Build 53 — Brief 063 · File Versions (2026-12-21)

Every file the published page loads now names the publish it belongs to, so a phone can't run a new page with an old rules file from its cache (Safari did this on 20 Dec: a legal Breakaway was refused until a reload). Nothing in the game changes.

**What the Editor will notice**
- After a merge, the page opens on the new files without a manual reload. The first proof comes with the next build that changes a rule.
- Previews do the same: each push to a pull request gets fresh files.

**Under the hood**
- `tools/file-keys.js` rewrites the published copy only: every local `<script>`/`<link>` in `index.html`, the bot's worker address and its `importScripts` names get `?v=<key>`, the commit's 12-character SHA. It also writes `files: "<key>"` into the published `version.js` (not shown on screen). It refuses if a place it rewrites is missing.
- `play-links.yml` runs it right after copying the board: main's commit at the root, the pull request's head commit on a preview (an unsynced branch uses main's copy of the tool).
- `tools/test_file_keys.js` checks every load is keyed, that nothing in the board loads a file another way, and that the keyed page starts and plays a bot turn in a browser.

## v4.11.00 · Build 53 — Brief 064 · Quick features (2026-12-21)

Two shortcuts: start a rematch without finishing the game, and give the bot your exact squad in one tap. No rule or bot changes; every match plays and replays as before.

**What the Editor will notice**
- The Options menu has **Rematch** (looping arrow) whenever a match is being played, deploy or play, on your turn or the bot's, just above Surrender. It isn't there once the match is over or in a Learn to play lesson.
- It opens the same rematch sheet as the end of a match. While the sheet is open the bot waits after the move it was playing, and the field takes no taps. Cancel (or Escape) goes back to the game.
- Start rematch (or Next: Lineup) first asks **Abandon the match in progress?** with **Abandon and rematch**. The old match is filed under Matches as unfinished only when the rematch actually starts, so backing out of the Lineup screen leaves it live.
- The Lineup screen has a **Mirror** button between Reset and Start match when you play one bot (any squad rule but Random). It copies your squad, keeper included, to the bot: "North lineup now matches yours." Clear in the bot box undoes it; later edits to your own squad don't carry over.
- Mirror is greyed until you've picked a legal squad; tapping it then says why.

**Under the hood**
- `bars.js`: the `menu-rematch` item; `taps.js`: the menu action, `rm-cancel` back to the game over a match in progress, play and deploy actions and field taps held while the sheet is open (`rematchHeld`); `main.js`: Escape the same.
- `matches.js`: `rematchGo` asks before leaving a match in progress; `startRematch` files it with `fileAbandoned`, which New game's `abandonCurrent` now shares (same record, same `how`); `replayState` builds a match's state from its record.
- `botturn.js`: the bot neither starts a think nor lands a move while the rematch sheet is up.
- `lineup.js`: Mirror (`lineup-mirror`), copying into `App.botPicks` as Pick lineup already does; nothing new is stored or recorded.
- New test `test_quickfeatures.js` (67 checks).

## v4.10.01 · Build 52 — Brief 062 · Replay hashes in parts (2026-12-21)

A tooling repair: the replay-hash checks run in parts side by side, so they stop creeping towards GitHub's time limits as rule sets and brains are added. Nothing a player sees changes.

**What the Editor will notice**
- A pull request's `version check and replay hashes` finishes much sooner. It took 68 minutes in one job (75 allowed); the hashes now run as six parts (two boards × three), each well under its limit.
- The release run's hash check is six parts too, each with its own line in the run's checks, so a part that fails or runs out of time is named. Before, one job took 4 h 08 min of its 5 h.
- If a part runs out of time, the check fails and its summary names the part. It never reads as passed.
- The hash lines themselves are unchanged, byte for byte, and the same games are hashed with the same seeds.

**Under the hood**
- `board/tests/regress_engine.js --part K/N` hashes only its share: each kind of line (each brain, each size) is dealt round the parts, starting at the part with the least work so far. Without `--part` it prints exactly what it did.
- `sims/lab/join_hashes.js` puts the parts back in order and refuses, naming it, a part that is missing, cut short, given twice or from another run.
- `checks.yml`: a `hashes` job (both boards × three parts, three at a time); `compare` joins them and writes the summary as before.
- `lab.yml`: six hash rows in the release-checks matrix; the merge job joins them into `hashes.txt` as before. The expected checks read the matrix rows from the workflow that ran, so an older commit replayed by main's backlog is judged by the rows it really ran.
- `sims/lab/test_hash_parts.js` checks the cut and the join on a stand-in board in seconds.
- The lab's plan no longer replays hashes to decide on a release run (it needed about 68 minutes in a 10-minute job). With the game key unchanged, a change to other board files can't change a game (Brief 057's check), so it gets none.

## v4.10.00 · Build 51 — Brief 060 · Breakaway weave (2026-12-21)

**What the Editor will notice**
- **New rule set v3.15, the new-game default.** Light Cavalry's Breakaway now hits every enemy it passes, of any type: riders and spear units too. Each enemy tapped before the strike is hit on the way, either ridden over (as before, Melee and Ranged units) or from the side, from a hex of the route next to it. Up to two hits on the way, then the strike; one hit each. No unit hit on the way reacts (no Parry, Trample or Pursuit against the rider during the ride). Older rule sets play exactly as before.
- **The preview shows who is hit, and from where**: a unit hit from the side gets its own short gold lance from the hex its hit comes from; its number moves to the top left when that lance comes in from the right. Tapping a second enemy turns the first into a hit on the way: its row keeps its Brace and loses Parry or Trample; Undo brings them back.
- **The set spear badge** now shows on the braced spearman when a Charge or Breakaway would take its spear (every rule set).
- New words on v3.15: "Tap enemies to hit on the way, then the strike", the key's Breakaway line, "already hit on the way", "No hex left to hit … from", and the log's "hits X from the side". The ability line reads "Rides past up to 2 enemies, hitting each once as it goes, then strikes a last one. A normal hit each."
- **Brain 17 (Breakaway weave) is the new default opponent**: Brain 16 that plans its Breakaways through any enemy in reach. It beats Brain 16 at 9v9 (55%, 1,000 games) and holds level at 13v13; 5v5 and 7v7 play exactly as Brain 16.
- The lab counts Breakaway hits from the side, those on Cavalry or Anti-Cavalry, three-hit firings and firings with a rider or spear hit on the way.

## No game version · Build 50 — Brief 061 · Repairs (2026-12-20)

Three tooling repairs: results stop getting stuck, the night checks stop running out of time, and the board stops saying "Main is broken" when main is fine. Nothing a player sees changes.

**What the Editor will notice**
- The night checks finish again. They ran as one job that had grown to 82 to 105 minutes, and on 15, 16, 17 and 18 Dec they hit GitHub's 2-hour limit and filed nothing. They now run as five parts side by side (each slow test on its own); on 19 Dec the whole run took 41 minutes.
- If a part ever does run out of time, the "Night checks failed" issue says which part, and the night counts as not run, so the next start runs it again.
- A results pull request that waits more than 6 hours shows in Needs you as "Results waiting to merge", with its link, not as "Main is broken".
- A lab run that GitHub dropped from its queue, or that was stopped, no longer makes main read Broken.
- A results pull request that clashes with main in `results/same.csv` or `results/nightly.csv` now merges itself (it waited 14 hours for a hand fix on 19 Dec).

**Under the hood**
- `sims/lab/union_csv.js`: keeps every row from both sides of an append-only table (header once, main's row when both carry the same id, newest first); `refresh.sh` uses it, then rebuilds the index as before. Any other clash is still left for a person.
- `night-checks.yml`: a `parts` job lists the test groups with night tests (`tools/run-tests.js --parts`), (one per test group, one per slow test), a matrix runs each with its own 2-hour limit, and a `file the night` job files the result, opens the issue and turns the run red, as before.
- `night_once.js`: a run that ended timed out, or with a part that didn't finish, doesn't count as tonight's; the board's night start reads runs the same way.
- `board.js`: a stuck delivery is its own Needs you row and BOARD.md line; a cancelled lab run is not read as a failed release run.

## v4.09.00 · Build 50 — Brief 059 · Evade holding (2026-12-19)

**What the Editor will notice**
- **The computer opponent is now Brain 16 (Evade holding)**: Brain 15's riding plus Brain 14's way with Banked Evade. On v3.14 a Light unit that has attacked can wait while its friends attack (giving them Support), then step away before the turn ends; it never leaves a held Evade to lapse. It beats Brain 15 53.3% at 9v9 and 54.6% at 13v13, and is level at 5v5 and 7v7 (2,000 games a format, KO and TKO wins).
- Where it still differs from the Editor's way: with no Heavy to finish, it kills without first stepping its waiting Light unit to safety; with Command for one action left, it takes one more hit over the Evade; and it barely cares which Light unit finishes a kill (`F059-1`, `F059-2`). It takes about half as many Evades as Brain 15 in the bigger formats (`F050-2`).
- The lab counts how Evades are held, taken, lost to a kill and lapsed for each side, kills that cost a Light unit its Evade when a Heavy could have struck instead, who finishes all-Light kills, Light units left within reach of two or more enemies, and Evades missed for lack of Command (`evadehold`).

## v4.08.01 · Build 49 — Brief 058 · Tests that age well (2026-12-19)

The checks stop naming "the current default brain" and "the newest rule set" all over the place. Nothing a player sees changes.

**What the Editor will notice**
- The next build that adds a rule set or changes the default opponent should touch only one old test, `board/tests/test_current.js` (the tripwire), instead of breaking checks written for other builds.

**Under the hood**
- New `test_current.js` names the default opponent (Brain 15) and the newest preset (v3.14), and nothing else; its failure says what to update.
- The other tests check what a brain or a rule set is, by its id: "v3.13 follows v3.12 and no older preset has its switch" in place of "only v3.13 and v3.14 have it"; "the default keeps Brain 11's fort flag" in place of "the default is Brain 11, 12, 13 or 14".
- Brain 5 to Brain 11 and Brain 15's seeded games and the squad checks now play v3.14 by id instead of "the newest preset", so the same games are played whatever rule set comes next.

## v4.08.00 · Build 48 — Brief 054 · Primer 3 (2026-12-19)

Learn to play, chapter 1 finished: lessons 11 to 13 (Deploy, Real dice, How a match ends) and Your first match, a real 5v5 against the computer.

**What the Editor will notice**
- Chapter 1 has a second group, **Your first match**, with three lessons. Deploy opens on the real deployment screen: you place a Heavy-only squad yourself (Fill rest is dimmed) and tap Ready. Real dice is the first lesson where the dice roll: the attack bar has no box, and the done sheet says how much damage the roll gave. How a match ends starts on the match's last turn: ending at once is a draw; attacking the unit on the opponent's flag puts damage on the flag and wins at the turn limit.
- Once lesson 13 is done, the chapter's last row becomes **Your first match**, with Start. Its sheet says what the match will be (5v5, Heavy only, against the computer, which moves first, your squad picked for you); Start match begins a real match at deployment. With the computer first, your own first turn has full Command.
- That match is an ordinary match in every way: saved, in Matches, with links, rematch and the end-of-match sheet. When it ends, whatever the result, the row shows done, with Replay.

**Under the hood**
- The lesson runner gained a lesson that starts at deployment, real dice in a lesson, a lesson on the last turn, a unit placed on its own flag, and the goals "deployed", "attacked" and "win"; the check proves each new lesson as the earlier ones.
- New game's start and its "abandon the match in progress?" question are shared with Your first match, so both start matches the same way.
- No rule changes: every rule set replays as before.

## v4.07.00 · Build 47 — Brief 051 · Riding (2026-12-19)

**What the Editor will notice**
- **The computer opponent is now Brain 15 (Riding)**: Brain 13 that keeps its riders out of reach when they would end a turn alone. A rider with no friend beside it and no kill counts the hits it could take next turn one and a half times, so the turn-2 lone ride is gone far more often (riders lost by their side's turn 3 roughly halve in the screens). It beats Brain 13 52.8% at 9v9 and 66.8% at 13v13 (2,000 games each, KO and TKO wins). Its riders warm Breakaway again and again more often than Brain 13's (a known gap, `F051-1`).
- Two more Cavalry settings on the Opponent tab, both off on Brain 15 because the screens showed they lose games: **Warm-up from the ride** (a rider values its warm-up from the ride it could make next turn) and **Pursuit set-up** (a braced Light Cavalry counts the Pursuit an enemy beside it must risk).
- The lab counts the rider habits from the Bot behaviour queue (`riding`: riders lost by turn 3, Breakaway warm-ups in a row, Heavy Cavalry braces in a row) and the Editor's riding readings (`rider_play`: rider attacks, Command left unspent while riders live, Charge warm-ups with no Charge next turn, riders leaving the fight at full HP, turns with two or more rider attacks). 5v5 and 7v7 games are unchanged.

## v4.06.01 · Build 46 — Brief 056 · Screen position (2026-12-18)

Screens keep their place, and your turn opens on your front unit.

**What the Editor will notice**
- Lineup, New game, Game settings, Settings, Learn to play and the data screens no longer jump back to the top when you tap something: the screen stays exactly where you scrolled it.
- A control you pressed from the keyboard keeps the focus after the screen redraws (a keyboard or screen-reader user stays on the button they pressed).
- At the start of each of your turns (against the computer once its turn has played out, and in hot seat once the turn changes), the field slides once so your furthest-forward unit sits in the middle of the view. Your zoom never changes. A touch on the field during the slide stops it, and it doesn't move again that turn.
- The same happens on the first turn when you move first, and when you reopen a saved match on your turn. Lessons, deployment and watched games are unchanged.

**Under the hood**
- One helper (`paintView` in `board/app/core.js`) redraws a screen while keeping its scroll position and focus; every screen that redraws goes through it.
- The turn-start slide replaces the old hot-seat snap to your own flag end (`board/app/zoom.js`).
- Two new checks: `board/tests/test_keepscroll.js` and `board/tests/test_turnview.js`.
- The screen comparison tool (`sims/screens/compare.js`) turns the slide off by default so it compares like with like; `--turn-slide` keeps it on.
- No rule or bot changes: every rule set replays as before.

## No game version · Build 45 — Brief 057 · Screen-only checks (2026-12-18)

A screen-only pull request's checks no longer replay every rule set with every brain (about 67 minutes). Nothing a player sees changes.

**What the Editor will notice**
- A pull request that changes only screen files (`board/app/`, `ui.js`, `skin.js`, `index.html`) finishes its "version check and replay hashes" check in about a minute instead of about an hour.

**Under the hood**
- For a screen-only build, two fast checks replace the replay run: every game-key file (the game files, `rng.js`, and the lab's `play.js`, `order.js`, `plan.js`) must be identical to the base's, and the game files must load only game files (`sims/lab/test_game_files.js`, which also runs in every pull request's rules tests and fails on a planted case).
- A build that changes a game file is unchanged: it still replays 3 games, report only, and still gets its release run.
- Closes F052-2.

## v4.06.00 · Build 45 — Brief 053 · Primer 2 (2026-12-17)

Learn to play, chapter 1 complete: seven new lessons, lessons 4 to 10 (Stamina, Command, Brace, Block the way, Special attacks, Take the flag, Hold the flag).

**What the Editor will notice**
- Chapter 1, The rules, now holds ten lessons. Each new one teaches one idea using what the earlier ones taught: walking a unit until its Stamina runs out, spending the whole side's Command, bracing a unit to survive an attack, standing in the opponent's path, aiming a special attack at three units at once, pulling the enemy flag down, and standing a unit on your own flag to keep it up.
- In Brace, Block the way and Hold the flag the **opponent takes its turn** when you end yours: its unit walks and attacks with the same turn line and animations as a match, the lesson card stays up, and the sheet appears when the opponent's turn ends. The opponent plays a fixed script, not the computer opponent.
- Special attacks is a two-turn lesson: the special needs a turn to warm up, so the lesson runs until the end of your second turn.
- Lessons now open framed on everything that matters: your units, the opponent's units, the highlighted hexes and the goal's flag, between the lesson card and the unit bar.
- A long lesson title on a narrow phone now ends in "…" instead of wrapping.

**Under the hood**
- The bracing and special-attack text on unit cards now comes from one shared file (`board/abilities.js`) that the lessons read too; the wording on the cards is unchanged.
- `board/tests/test_primer.js` now plays the opponent's turn and both turns of a two-turn lesson when it proves each lesson can be done, and proves each lesson's key idea is needed (for example, Brace can't be done without bracing, Command can't be done with one less Command).
- No rule changes: every rule set replays as before.

## v4.05.00 · Build 44 — Brief 050 · Banked Evade (2026-12-17)

**What the Editor will notice**
- New rule set **v3.14**, the new-game default (locked by the Editor 17 Dec, without the brake). A Light unit that attacks and leaves its target standing keeps its Evade until its side's turn ends: other units may act first, it still gives Support while it waits, and it may split the Evade into several moves. The Evade is lost if the unit it attacked is removed. Older rule sets play exactly as before.
- Picking another unit no longer ends a waiting Evade on v3.14; picking the Light unit again shows its Evade hexes. The Rules sheet's Evade row reads as the amended rule.
- A new opponent, **Brain 14 (banked Evade)**, on the Opponent tab: Brain 13 that, on v3.14, lets its Light units attack, lend their Support to the attacks that follow, and step away before the turn ends. On every other rule set it plays Brain 13 move for move. The computer opponent stays Brain 13 (Brain 14 was level with it at 5v5 and 9v9).
- Fixed: the Rules sheet's switch table drew nothing (a missing comma from Brief 049).
- The lab counts banked Evades (`banked`): held, lost to a kill, lapsed at the turn end, and the Support waiting units gave.

## v4.04.01 · Build 43 — Brief 052 · Scoreboard circles (2026-12-16)

**What the Editor will notice**
- On a phone, a side with 9 or more units shows its circles in two rows (13 is 7 over 6, 9 is 5 over 4), full size instead of squashed into slivers. On an odd count the lower row sits half a step in, each circle in the gap between two above. With 8 or fewer, one row as before.
- Each side's first row sits on the Command squares' line whatever the count, so 7 against 13 lines up. With two rows the scoreboard is 7 px taller (84 to 91 px); the field gives up those 7 px.
- Circles go hollow from the right on both sides: the lower row first, then the upper.
- If a side's row does not fit its room (a narrow phone, or 8 in one row at 13v13), the gaps shrink first (to 1 px), then the circles (to 4 px).
- North's circles now start on the bar's edge: before, they sat 7 px in, borrowing a style from the bot's "scheming" dots (phone and desktop). Desktop keeps one row of circles.

## No game version · Build 42 — Brief 047-4 · Flag merge (2026-12-15)

Pull requests that change only flags merge themselves again, as they did until 13 Dec. No game file changed: every match plays and replays exactly as before.

**What the Editor will notice**
- A flags-only pull request that isn't a Draft turns on its own auto-merge again and merges once its checks pass. No more merging those by hand.
- The "flags merge themselves" runs in the Actions tab start again instead of failing at startup.

**Under the hood**
- `flag-automerge.yml` is back on the `pull_request` trigger. GitHub has blocked `pull_request_target` by default on public repositories since 2 Dec 2026, so every run since brief 047 failed at startup.
- A new check fails any workflow that uses `pull_request_target`, and says why.

## No game version · Build 42 — Brief 047-3 · Night tooling (2026-12-15)

The night now starts on time on any evening with some activity, a night that starts late no longer takes every machine in the Editor's day, and a results delivery stuck on an old failure of main fixes itself. No game file changed: every match plays and replays exactly as before.

**What the Editor will notice**
- In the Actions tab, a night-checks run "started by hand" soon after 7 pm ET on evenings with a push or pull request change: the status board started it because GitHub's own schedule was late. The scheduled starts that follow show as cancelled (they stood down). Off switch: `boardStartsNight` in `sims/lab/capacity.json`.
- A night that GitHub starts late (after 4 am ET) no longer takes all 20 machines: the lab runs behind it take the daytime share, like any daytime run.
- A results pull request whose checks failed only because of main's own tests gets main merged in and its checks restarted by "results refresh" within the hour, instead of waiting for someone to close and reopen it.

**Under the hood**
- New `sims/lab/night_start.js` and a step in `status-board.yml` (its `actions` permission goes from read to write); "tonight" is `night_once.js`'s.
- `capacity.js`: the nightly chain takes the night share only inside the window.
- `refresh.sh`: a `lab/*` delivery behind main with no conflict and a failed latest `checks` run is merged with main, pushed, its checks restarted and auto-merge turned on again.

## v4.04.00 · Build 42 — Brief 049 · Turn-limit order (2026-12-15)

**What the Editor will notice**
- New rule set **v3.13** (the new-game default): at the turn limit, more damage to the enemy flag wins and **level on the flag is a draw**. Units lost no longer break a tie, and a double knockout follows the same order. A level game reads "Draw at the turn limit" in the log and on the result screen. Older rule sets play exactly as before.
- A new opponent, **Brain 13 (plays to finish)**, on the Opponent tab: Brain 12 that values how a game ends (finish 3, win on the clock 1, draw 0, lose −1), so near the limit it presses a lead that is only on units. Its holder stays on a threatened flag: it reads the enemy's best single pull with Support (**Fort pull**), and a holder that is its side's last unit leaves only when its own attack wins the race (**Lone holder stays**). Game 4's walk-off (13v13, turn 13) no longer happens with Brain 13. **Brain 13 is the new default opponent** (the Editor, F049-1): it cleared three of the four checks, and the one it missed (lone holders at the 5v5 limit, 13 to 9 in 1,000 games) is too rare to measure.
- The board no longer offers a rider a move onto the hex it already stands on (F012-2-1), on every rule set.
- The Rules sheet names the turn-limit order as each rule set plays it, with v3.13's new switch listed.
- The lab counts side-turns that end with a side's flag empty while an enemy could pull it next turn, and how often the flag then falls (`open_flag`). A new random-play check plays games of random legal actions on the newest rule set in all four formats.

## No game version · Build 41 — Brief 047-2 · Night backup (2026-12-15)

The night checks get two more chances to start each night, and the status board says plainly when they didn't. No game file changed: every match plays and replays exactly as before.

**What the Editor will notice**
- If the night checks haven't started by 03:00 UTC (10 pm ET in winter), the status board says "Nightly checks: didn't start tonight", with a Heads up pill, instead of showing last night's pass.
- In the Actions tab, a backup start that wasn't needed shows as a cancelled night-checks run. That's expected: it saw tonight's checks had already run and stood down. The lab doesn't start after it.

**Under the hood**
- `night-checks.yml` starts at 00:07 UTC, with backups at 00:37 and 01:37 UTC. A new `once` job (`sims/lab/night_once.js`) lets only the first scheduled start of the night run; a hand start always runs.
- The lab ignores a cancelled night-checks run (`lab.yml`).

## No game version · Build 41 — Brief 044-3 · Results fix (2026-12-14)

Release results can merge again. Two status page checks expected the text of one particular release run (v4.01.00), so as soon as the lab filed a newer one, every release results pull request failed its checks and never merged (v4.02.00's, #148, sat for a day). The checks now read results pinned to the run they were written for, and a new check files a fake newer run to make sure no status check depends on what's filed next.

**What the Editor will notice**
- A results delivery that has waited more than 6 hours shows main as **Broken** on the status page, at the top of Needs you and in `BOARD.md`, for example: "v4.02.00's results are waiting to merge in #148 (open 23 h): their checks failed." It goes away once the pull request merges or closes (F048-2).
- Trends moves on to v4.02.00 once #148 merges.

## v4.03.00 · Build 41 — Brief 046 · Primer (2026-12-14)

Learn to play: the first three lessons of the primer. Each lesson is a real match on the newest rule set, one turn long, with one goal.

**What the Editor will notice**
- Home has a **Learn to play** card under New game (under Continue match and New game when a match is in progress). It opens the three chapters; chapter 1, The rules, holds lessons 1 Move, 2 Attack and 3 Support. Chapters 2 and 3 appear once they have lessons.
- In a lesson, a card at the top of the field (desktop: in the left panel) says what to do in plain words: no class names, nothing written on the field, just the highlighted hex. Each lesson uses what the earlier ones taught (step in to attack, walk a second unit in to support). Actions the lesson doesn't teach are dimmed and do nothing; Cancel, End unit, End turn and Undo always work.
- Lessons use **steady dice**: every attack lands its normal result, boxed in gold on the attack bar.
- Reach the goal and the sheet says "Lesson complete" and offers the next lesson. Miss it and the sheet says what happened (in Support, a lone attack shows how much HP it left) and offers Try again.
- Progress stays on the device. Lessons write no match record and never appear in Matches or stats.

**Under the hood**
- Lessons are data (`board/primer/lessons.js`): unit places, goals and card text, with every number on a card read from the rule set. Change a unit's strength or the support bonus and the lessons follow with no edit.
- `board/tests/test_primer.js` proves on every shipped rule set that each lesson can be done in one turn, isn't already done, and (lesson 3) can't be done without the friend.
- The only engine change is the steady-dice match flag; without it nothing changes, and every rule set replays as before.

## No game version · Build 40 — Brief 048 · Version tags and failed release runs (2026-12-14)

Every published version of the game now has a tag on GitHub (vX.YY.ZZ), so any version can be fetched again exactly as it was: the repository's Tags page lists them, oldest v3.20.00 (where version counting started). Each new version is tagged when main is published; tags never move.

The status board's "Main is broken" row now also shows a release run on main that failed or was cancelled before it could file its results, with a link to the failed run. It clears when a later run passes.

## No game version · Build 40 — Brief 047 · Night window (2026-12-13)

The lab's full-machine night now runs from 7 pm to 4 am ET (was 11 pm to 7 am), and main's night checks start at 7:07 pm ET in winter (8:07 pm in summer time), so the queued lab runs start when the window opens. No game file changed: every match plays and replays exactly as before.

**What the Editor will notice**
- The status board's Results line shows the night checks at about 7:10 pm ET from the evening after the merge.
- Lab runs started between 7 pm and 4 am take all 20 machines; from 4 am to 7 pm the daytime shares apply as before.

**Under the hood**
- `sims/lab/capacity.json` (`nightStartHourET` 19, `nightEndHourET` 4) and `night-checks.yml` (`7 0 * * *`) set the window; `CLAUDE.md` says to change both together.
- The flag auto-merge workflow now runs on `pull_request_target`, so a pull request that edits it runs main's copy, not its own.

## v4.02.00 · Build 40 — Brief 043 · Cavalry tuning (2026-12-13)

**What the Editor will notice**
- The computer opponent is now **Brain 12 (Cavalry tuning)**. It no longer holds Arc Hit ready for two enemies who never line up, so fewer 5v5 games run out the clock: 27% end on the turn limit against itself, down from 32% with Brain 11. Its Heavy Cavalry braces less for Trample. At 7v7, 9v9 and 13v13 it plays as well as Brain 11, within the noise.
- Four new settings on the Opponent tab, each at a value that plays exactly as before on Brain 11: **Warm only for a ride**, **Arc Hit pair**, **Fort brace** and **Fort guard**.
- No rule set plays differently. The lab can try one sim-only Pursuit idea (a Pursued unit loses only its Stamina, no HP) through a lab order; no preset has it. The bot almost never triggers Pursuit, so the idea isn't judged yet.
- New lab measures: warm-ups per special, fort deaths (holder removed on its own flag) and ride-overs.

## v4.01.02 · Build 39 — Brief 045 · App split (2026-12-13)

The board's screen code, one 3,835-line file (`board/app.js`), is now fifteen smaller files in `board/app/`, one per screen area. Nothing a player sees, taps or saves changes: every screen, word and timing is as before, and every match plays and replays exactly as before.

**What the Editor will notice**
- Nothing in the game. That is the point: the screenshots of every approved screen are pixel-identical to the live board, and a whole Computer vs Computer game copies the same match record, byte for byte.
- Two screen builds can now run side by side without a painful sync, as long as they touch different screen areas.

**Under the hood**
- `board/app/core.js` loads first and `board/app/main.js` last; the files share what they need through one namespace on the board page only. The lab, the bot and the tests that load the engine never see it.
- `sims/screens/compare.js` screenshots the same 18 states on two boards and counts the pixels that differ, so any later tidy-up of the screen code can prove the same thing.
- The lab counts every file in `board/app/` as a screen file: a change there never starts a release run.

## No game version · Build 38 — Brief 044-2 · Flag merge fix (2026-12-13)

Flags that close themselves now actually run. Brief 044's workflow file had a typo-level YAML error (a colon inside a warning message), so GitHub refused to read it and flag-only pull requests never turned on auto-merge. The two steps are rewritten so GitHub can read them; what they do is unchanged.

A new check reads every workflow file the way GitHub does and fails, naming the file and line, if one can't be read, so this can't slip through again.

## v4.01.01 · Build 38 — Brief 042 · Hex size readout, and Format on New game (2026-12-13)

Screens only: no rule, brain or game file changes; every match plays and replays exactly as before.

**What the Editor will notice**
- **Hex size readout (a tuning tool).** In a match, Settings → FIELD → Hex size: Off (the default) or On. On shows a small dark pill at the bottom left of the field, just above the unit bar: `Hex 54 px · view 393 × 402 · ×3 · 7v7 · default` (the hex's width corner to corner, the field area, the screen's pixel ratio, the format, and the zoom: default, in, out or custom). It follows every pinch, wheel turn, zoom button, + and − key, rotation and the deployment fit. Tap it to copy the line ("Copied" for a second). Kept on this phone only: never in a match, record, link or replay.
- **Format is the first thing on New game**, above North, with the turn limit under it (`35 turns per player.`). It works as before: 9v9 and 13v13 open Cavalry only; going back to 5v5 or 7v7 turns Cavalry only back to Open.
- **Game settings no longer shows Format**; its note now says Format is on the New game screen. Reset still returns 7v7. The Game settings line on New game no longer lists the format.

## No game version · Build 37 — Brief 044 · Status board (2026-12-13)

The status page answers "what needs the Editor now?" first, and Trends shows three key indicators against their targets. No game file changed: every match plays and replays exactly as before.

**What the Editor will notice**
- **Needs you** at the top of the Status tab and of `BOARD.md`: a numbered list of what waits on him (main broken, builds to review or merge, flags asking a question, stale chats), each with one action link. When nothing does, one line says so.
- **Trends** is three cards, one per key indicator (stalls, fairness, bot speed), each with a chart of every release run against its target zone. Hover or tap a version to see every format's number. The old tiles and tables are gone; the minor measures sit below in plain tables with a version picker.
- **Results** on the Status tab shows all four formats (5v5, 7v7, 9v9, 13v13) against the targets, with a word and an icon in every pill, not colour alone.
- **Merged** names follow-up builds correctly: 012-2 and 012-3 show their own names, not 012's.
- **Broken** also shows when the newest release run on main failed its release checks (F038-2), not only when the checks workflow failed.
- **Flags close themselves**: a pull request into main that changes only `FLAGS.md` or `flags/*.md` (not a Draft, not a fork) merges by itself once the checks pass. Anything else still waits for the Editor.

Targets live in `sims/status/targets.json`; a design chat changes a target by editing that file only.

## v4.01.00 · Build 37 — Brief 041 · Arc Hit on an empty centre (2026-12-12)

Rule set v3.12, the new-game default: v3.11 with one change (Game Laws 6.17). Every older rule set plays and replays exactly as before.

**What the Editor will notice**
- **Arc Hit can aim at a hex, not only an enemy.** A charged Heavy Melee may centre its Arc Hit on any hex next to it that isn't a flag hex: an enemy (as before), an empty hex or a hex with one of its own units, as long as an enemy is in the arc. So two enemies with one hex between them can now be hit together. Your own units in the arc are never hit.
- **Aiming:** with Arc Hit armed, enemies get the red ring as before and every hex it can be aimed at gets the same ring, dashed. Tap it (or hover on desktop): the arc is outlined, the gold sheet lists every enemy hit, and the blade sweeps through that hex. Tapping your own unit on a ringed hex aims the swing; it doesn't select that unit. An empty hex that can't be aimed at gives its reason ("No enemy in that arc").
- **Who hits back:** aimed at an enemy, only that unit can react (as on v3.11). Aimed at an empty hex or a friend's hex, one enemy hit with a reaction ready parries or Tramples: the one with more HP left after the hit, then higher base HP, then the lower unit number. The sheet names it, or says nobody can (a holder attacking from its own flag).
- **The computer uses it** (Brain 11, a setting of its own: **Arc Hit at a hex** on the Opponent tab) and expects you to. It is rare: Arc Hit itself is rare in bot play.
- The unit card's Arc Hit line, the key and the match log say where an Arc Hit was aimed.

## v4.00.02 · Build 36 — Brief 012-3 · Rides trace their route (2026-12-12)

The Editor's request, 11 Dec. Screen only: every rule set plays and replays exactly as before.

**What the Editor will notice**
- A Charge or Breakaway no longer jumps straight to its target: the rider moves along its route hex by hex with a gold line tracing it.
- A unit a Breakaway rides over takes its hit as the rider passes it, then the strike lands on the target.
- A set spear or Pursuit on the rider on the way shows where it happened.
- The route line clears once the strike lands, so the HP numbers along it are readable.

## v4.00.01 · Build 35 — Brief 012-2 · Cavalry follow-ups (2026-12-12)

Fixes after the red teams' review of Cavalry (#111) and the Editor's hands-on check. No rule changes: every rule set, v3.11 included, plays and replays exactly as before.

**What the Editor will notice**
- **No more "NaN" when the fort blocks a parry.** When a holder attacks a braced Heavy Melee from its own flag, the attack shows no parry number and the match log has no parry line (they read "NaN" and "−NaN").
- **Breakaway's taps go in the order you tap them.** An enemy, then an empty hex beyond it, then a second enemy rides that route; before, the screen put the empty hex first and refused. Because of this, an empty hex tapped after an enemy makes that enemy one you ride over, so you then tap the strike.
- **Undo takes back one tap.** After two enemy taps, one Undo makes the first enemy the strike again.
- **A rider stopped by a set spear is offered only what the rules allow:** attacking that spearman (its special included), bracing or warming up. No other attack, no flag pull, no swap.
- **Refusal messages name units in full** ("Heavy Cavalry is out of reach…"), never with codes.
- **A rider never shows its own hex as a move.** When it truly can't move, "No movement available this turn" shows.
- **The Charge and Breakaway confirm buttons show what the chosen ride costs** (route plus strike), not a flat −1 Stamina.
- **Watch links shared through apps open.** Fields that apps and ads add (`fbclid`, `gclid`, `utm_…` and a few others) are ignored. Any other unknown field is still refused.
- **Watch links can start at a turn:** add `&t=12` and turns 1 to 11 play through with no animation, as Skip does.
- **Safer watch links.** A link that tries to change something other than the rule set's own numbers and switches is refused with its reason. So is a word where a number belongs, and Cavalry turned off for a lineup that has riders.
- Under the hood: the engine now refuses a Breakaway that Pursuit would end before the strike, as it already did for Charge (no board, bot or record could make one). The board check now also plays one 9v9 Cavalry game.

## v4.00.00 · Build 34 — Brief 012 · Cavalry (2026-12-11)

The first X build: rule set v3.11, two new units, two new formats. Every older rule set plays and replays exactly as before.

**What the Editor will notice**
- **9v9 and 13v13** are playable on v3.11, with two mounted units: **Heavy Cavalry** (Mark, brace Trample, special Charge) and **Light Cavalry** (slips through zones, brace Pursuit, Evade, special Breakaway). Each counts 2 UC. 5v5 and 7v7 stay foot only.
- **Vault:** riders ride over other units (never over Anti-Cavalry, Cavalry or a flag), and never onto a flag. A braced Heavy Anti-Cavalry closes the hexes next to it to vaulting and stops a rider that arrives beside it (2 damage).
- **Charge:** tap Charge and the hexes where the ride can end light up with their multiplier; tap one, then a target (head-on marked). **Breakaway:** tap enemies to ride over and the last one is the strike; an empty hex is a waypoint; Undo takes back the last tap. After each tap the field shades where the next tap can still reach. Both previews show the exact damage.
- **Trample and Pursuit:** a braced Heavy Cavalry hits back and swaps hexes with its first melee attacker; a braced Light Cavalry hits a unit stepping away from it and leaves it **Pursued** (1 Stamina down next turn). The attack and move previews show both.
- **The fort:** a holder attacking from its own flag, or a unit stepping onto or off its own flag, gets no brace reaction against it (no parry, Weave, Fend, spear, Trample or Pursuit). **Only the aimed unit reacts** to an attack that hits several units.
- On a phone, 9v9 and 13v13 open with 7v7's hex size on your own half; the computer's riders warm up, Charge and Breakaway (Brain 11 learned Cavalry on settings of its own, **Cavalry taught** on the Opponent tab).

## v3.25.00 · Build 33 — Brief 040 · Fort flag (Brain 11) (2026-12-05)

A new brain, no rule or screen change (rule set v3.10 stays the newest). Brain 11 becomes the default opponent.

**What the Editor will notice**
- The computer's flag holder treats its flag like a fort: with your units in reach of its flag, it attacks from the flag instead of stepping off and letting you pull the flag down.
- With nothing of yours in reach of its flag, its holder still steps out to join a fight, and it still joins a storm when you're down to your holder alone (B4), as before.
- A new default opponent, **Brain 11**: Brain 10 plus one setting on the Opponent tab, **Fort flag** (0 plays as Brain 10). Brains 5 to 10 play exactly as before.
- The lab now counts every holder sortie on every run (joins, sorties with the flag under threat, free sorties) and whether the flag then lost HP or fell, in each run's summary.

## v3.24.00 · Build 32 — Brief 039 · Attack UI (2026-12-04)

Screen only (Approved UI v10): no rule, preset or brain change, every match replays exactly as before.

**What a player will notice**
- While you aim, the attacker's own line runs to its target: a sword cut (Melee), a spear thrust (Anti-Cavalry; Reach the same, longer), an arrow over everything (Ranged). Specials are gold versions, each with its own shape (Arc Hit's blade, Arrow Storm's three arrows, Skewer through two units, Javelin's thrown spear).
- When an attack plays, the line draws out, the damage floats up from the unit hit for about a second ("−6", "−9 · OUT" on a kill), then parry and set spear follow with their own numbers and icons. HP numbers change only when the hit lands.
- A unit moves only when the attack really moves it: a melee kill steps into the hex; moves slide hex by hex.
- The dark pill after an attack says only the dice ("Dice 7").
- The bot's actions animate the same way. New **Settings** screen in the match menu: Animation speed Slow / Medium (default) / Fast, and Hot-seat view (moved there from the menu). During the bot's turn **Skip** replaces End turn and plays the rest of that turn at once; a tap finishes only the attack playing.
- No damage number shown is larger than the HP the unit has left (a flag holder: the HP it shares with its flag): an overkill on a 4.5 HP unit reads "−4.5", in the attack and special panels, the floating number ("−4.5 · OUT") and the match log. The chance to kill is unchanged.

## No game version · Build 31 — Brief 038 · Lab: a release run passes only when every release check reported (2026-12-04)

Tooling, no rule, brain or screen change to the game (no game file touched, so no release run).

**What the Editor will notice**
- A release run whose check was cancelled or ran out of time is now posted as **failed**, naming the check: `regression hashes (no result: cancelled or timed out)`. Before, it was posted as passed.
- The lab's run on a pull request turns red in that case, and so does a release run on `main` (new).
- A later push with the same games no longer skips the release run because of such a "passed": the run is played again.
- The run folder records the gap too (`tables/checks.csv` and the summary's Checks line), so `main`'s backlog plays the version again.
- A passed release comment posted before this build is not believed: its game is played once more on the next lab run (no open pull request has one today).

## v3.23.00 · Build 31 — Brief 033 · Work cap (Brain 10) (2026-12-02)

A new brain, no rule or screen change (rule set v3.10 stays the newest). Brain 10 becomes the default opponent.

**What the Editor will notice**
- The computer opponent thinks faster on big turns, and on every brain: two speed-ups that change no move (the same games, about 6 times faster on a 13v13 turn in testing).
- A new default opponent, **Brain 10**: Brain 8 with a ceiling on how hard it thinks in one turn, counted in positions weighed up (10,000 per turn), never in seconds, so every device plays the same move. At 5v5 and 7v7 it plays exactly like Brain 8: in 1,200 test games the ceiling was never reached, and every game was move-for-move the same.
- On the Opponent tab, Brain 10 has a new setting, **Work cap** (0 means no cap).
- The lab now records every side-turn's time, positions and plans per brain, and whether the cap bit.

## No game version · Build 30 — Brief 037-3 · Lab: Trends checks read a frozen back-fill (2026-12-02)

Tooling, test only: no change to the Trends tab, the status page, the lab or any game file (no release run).

**What the Editor will notice**
- A new release run on main can no longer fail the checks. `sims/status/test_trends.js` read main's live results, so v3.22.01's release run (results pull request #99) moved v3.20.00's 5v5 turn limit past the 3-standard-error line and broke the check that it isn't bold. The rule was working as built; the test was the problem.
- Every check on the real back-fill now reads only the versions it was written for, v3.05.02 to v3.22.00 (20 release runs and 2 same-games versions), however many runs are filed after them. A new check makes sure a later run is left out.
- Once #99 merges, the live Trends tab will show v3.20.00's 5v5 turn limit as "outside the stretch": that is the rule as built, judged on one more run.

## No game version · Build 30 — Brief 036-2 · Lab: waiting job orders still get played (2026-12-02)

Tooling fix to Brief 036 (F036-2), no rule, brain or screen change.

**What the Editor will notice**
- If a pull request's job order never got its lab run (the pull request had merge conflicts, or GitHub had an outage), the next push of any kind, a Report push included, now plays it, as long as no lab run is already playing for that pull request. It cancels nothing.
- Everything Brief 036 fixed stays: a docs push still never stops a playing run, and a stopped run still files nothing.
- One pull request GitHub has lost track of (results pull request #98 has no head on GitHub) no longer blocks every other pull request. The waits-on check and the status board now fetch each pull request on its own and skip a missing one with a one-line warning naming it. If the waits-on script fails, its job now shows red instead of a false green.

## No game version · Build 30 — Brief 037-2 · Lab: Trends judged over stretches, and the bot's typical turn (2026-12-02)

Tooling, no rule, brain or screen change to the game (no game file touched, so no release run).

**What the Editor will notice**
- The Trends tab no longer judges a version against the one before it. A **stretch** is a run of versions with the same rule set and default brain; each version is judged against the rest of its stretch. A number is bold only when it is **outside the stretch** (more than 3 standard errors), **drifting** (three versions in a row each 1.5 standard errors the same way) or where the **game changed** (a new stretch against the old one). The 5v5 wobble between v3.19.00 and v3.20.01 is no longer marked; the drops at Brain 8 and rule set v3.10 still are.
- Each chart shows every stretch as a flat line with a shaded band: where one more run of that stretch would land by chance.
- The lab now records every bot side-turn, so Trends shows the bot's median and 95th-percentile turn beside the worst, counted in positions scored (the same on any machine), with milliseconds in small type as a guide. The median and 95th start with the first release run after this build; the worst goes back to v3.11.00.
- A run folder gets `tables/sideturn.csv` (median, 95th percentile and worst side-turn per matchup), and `games.csv` two new columns at the end.
- `BOARD.md`'s TRENDS lines give the latest version's turn-limit and first mover's shares with their verdict word.
- Fixed: a run's `tables/timing.csv` now gives the worst side-turn in positions (`bot_positions_max_turn`) as the worst game's worst; it used to add the games' worsts up. **Timing tables filed before this build hold the summed number.** `games.csv` was always right.

## v3.22.01 · Build 30 — Brief 035 · Format from the match (2026-12-02)

A fix; no rule, brain or screen change (rule set v3.10 stays the newest).

**What the Editor will notice**
- A squad that starts short (after the warning) now plays on its format's own field, with its turn limit and deploy area. Before, a 7v7 game with North one unit short played on the old oval with 25 turns.
- Nothing else changes: every saved game, watch link and lab game replays as it was played, even one played short on the old field.

**Behind the scenes**
- Every place that reads Command (the turn start, the enemy preview, the bot, the top bar and the start cover) reads it through one function, ready for Command per format (Brief 012).
- Rule sets may carry a turn limit for 9v9 and 13v13; no preset does yet.
- The squad fixer and Random count unit cap, so a 2-UC unit can't leave a bot's squad short. With every card 1 UC (every preset today) Random draws exactly what it drew before.

## No game version · Build 29 — Brief 037 · Lab: a Trends tab on the status page (2026-12-02)

Tooling, no rule, brain or screen change to the game (no game file touched, so no release run).

**What the Editor will notice**
- The status page has two tabs at the top: **Status** (the page as before) and **Trends**. A link ending in `#trends` opens Trends.
- Trends shows every version's release run as one point: four headline tiles per format (ended on the turn limit, first mover's share of decisive games, tiebreak wins, worst bot side-turn) with the change since the previous version marked **real** or **noise**.
- Four small charts, one line per format, with dashed markers where the rule set or the default brain changed, and a band of ±2 standard errors around the latest point.
- A table of every version, newest first, with every measure; real changes in bold; tap a version to open its release run on GitHub.
- `BOARD.md` gets a short TRENDS section: per format, the last three versions' turn-limit and first mover's shares.
- Back-filled from the 20 release runs already filed (v3.05.02 to v3.21.00), plus v3.20.02 as "same games as v3.20.01". New formats (9v9, 13v13) appear by themselves when a release run plays them.

## No game version · Build 29 — Brief 036 · Lab: a cancelled run loses nothing (2026-12-02)

Tooling, no rule, brain or screen change (no game file touched, so no release run).

**What the Editor will notice**
- Pushing the Report, a flag row, a changelog or any other `.md` file to a pull request no longer stops its lab run. Only a push that changes a job order (`studies/queue/`), `board/`, `sims/lab/` or `releases/` (or a force push) stops the playing run and starts a new one.
- A stopped lab run files nothing and leaves its job orders queued, so the new run plays them. No more empty "Failed: cancelled" run folders, and no job order is ever moved to `studies/done/` with 0 games played.
- The status board says `Lab key expires on <date>: renew it` from 30 days before the lab's key expires, and `Lab key expired on <date>: results can't reach main` after, once the repository variable `LAB_TOKEN_EXPIRES` is set.
- Code chats no longer need to hold back pushes while a lab run plays.

## v3.22.00 · Build 29 — Brief 034 · Bot thinking (2026-12-02)

Screen change (Approved UI v9). No rule, preset or brain change: the bot picks exactly the same moves as before.

**What the Editor will notice**
- The game no longer freezes while the computer opponent thinks: the field scrolls, taps and the menu work during its turn. Its thinking now runs beside the screen (a Web Worker) instead of on it.
- Before the bot's first move of a turn the unit bar says "North is scheming" (or South) with three moving dots. "Thinking…" is gone.
- A thin line on the unit bar's top edge shimmers while the bot thinks and fills in its colour as it plays its plan; it stays until the bot's turn really ends, is full for a moment, then fades.
- The bot's reasons no longer end "(plan: N steps left)" on screen (the saved match keeps them).
- During the bot's turn End turn, Undo and every action stay unavailable; tapping units to look at them still works.
- If a browser refuses the worker (some do for a page opened straight from a folder), the bot thinks the old way, silently.

## No game version · Build 28 — Brief 031-2 · A failed release run never counts as done (2026-12-02)

Tooling only, no rule, brain or screen change. Follow-up to Brief 031 (F031-1).

**What the Editor will notice**
- A pull request whose release run failed its checks no longer looks green: its lab run goes red, and the status board and page show it as **Broken** ("release checks failed") until a run passes.
- The next push to that pull request plays the release run again on the current code, even when the games are the same. The plan says why: "a release run with key … exists but its checks failed: re-checking".
- On `main`, a version whose filed release run failed its checks gets played again at its own commit (once more at most), and no later version's "same games as" line points at a failed run.

## v3.21.00 · Build 28 — Brief 030 · Game start (2026-12-02)

Screens (Approved UI v8) and one set-up rule: squad rules. No rule set, brain or preset changes; every saved match replays as before.

**What the Editor will notice**
- **New game is one screen.** Both sides (Human or Bot, name, era, region; a bot's difficulty and personality), Swap ends, Moves first, **Squad rules**, a Game settings line and the seed with copy and New seed. Then the Lineup screen, then deployment.
- **Squad rules** (Game Laws 2.16): Open, Light only, Heavy only, Foot only, Cavalry only (needs 9v9 or 13v13, so greyed for now) and Random (both lineups drawn from the seed, straight to deployment). The bot picks its own lineup inside the rule.
- **Game settings** sits behind the settings line: format, rule set (Newest by default), overtime, rounds, each bot's brain (Default by default), dice, hot-seat view, and New seed or Keep this seed. Anything that differs from your last game shows **bold** in the line.
- **The Lineup screen is new.** Each row has one line of numbers (HP, Strength, Range or Reach, Move) and a name button that opens the unit's card. Units the rule forbids are locked. **Pick South lineup** lets you choose the bot's units for that game.
- **Short squads and the checks** (Game Laws 2.2). You can start below your unit cap: the first tap warns, a second tap within 4 seconds starts. Every lineup needs a foot unit. A lineup that breaks a rule can't start, from any path (Lineup, Random, rematch, watch link), and tapping the greyed button tells you why.
- Personality has its sheet (five sliders, 0 to 100, with number boxes). Difficulty, personality, overtime, rounds and dice are saved and shown as "Not built yet". The game ignores them.

**Under the hood**
- `board/squad.js` holds the squad checks: one function, which knows mounted units and Cavalry only from the unit data, ready for Brief 012. `watch.js` adds `squadCounts()` and an optional `squad=` in watch links. A link without one is Open and plays exactly as before. `squad.js` joins the game key.
- The squad rule is saved in the match record (`opts.squadRule`) and shown in Matches. A rematch keeps it and checks both lineups again.
- New tests: `test_squad.js` (the check table, the bot's lineups, bot minimum) and `test_gamestart.js` (the screens in a browser).

## v3.20.02 · Build 27 — Brief 032 · Version at merge: follow-ups (2026-11-28)

Tooling, no rule, brain or screen change (rule set v3.10 stays the newest). Finishes Brief 031's red team follow-ups.

**What the Editor will notice**
- A lab row from a build's own run (labelled like `v3.20.01+030`) no longer says "A different version" once that build has merged, as long as the board is on the version that build got. A row from a build that never merged still warns.
- A Revert pull request made with GitHub's Revert button fails with one line saying what to do: keep `releases/NNN.json` and add `releases/NNN-2.json` (ZZ or larger).
- A branch started on top of another open pull request fails with a message naming the other brief and saying to branch from main or the brief branch.
- In a Code session the version stamp needs `--local` and reminds you not to commit `board/version.js`.

## v3.20.01 · Build 26 — Brief 031 · Version at merge: merge in any order, no renumbering (2026-11-28)

Tooling, no rule, brain or screen change (rule set v3.10 stays the newest). The first version counted at merge. Rebuilt after the red team's design review (the brief's Amendments).

**What the Editor will notice**
- Builds merge in the order they are ready. A pull request carries no version number; it appears on the board and the live site after the merge (this build: one ZZ after v3.20.00). A preview's Home reads `<version>+NNN`, the version being the last one the branch really contains.
- A new required check, **waits-on**, blocks a build until every brief it waits on has merged and is in the branch ("028 merged: sync once to test on it"). It also fails a malformed `Waits on` row, a brief that doesn't exist and a loop. Tick it once every open pull request shows it (see the Report).
- The 2,000-game release run happens only when what decides the games changes (the game files, the dice seeds or the lab's play scripts), or a build names new rules or a new default brain. On `main` every version gets its run or a "same games as" line, even when merges come close together.
- A fix to a merged brief has a place: `NNN-2`.
- If `main` fails its checks after a merge, a "Main broken" issue opens and the status board says "main broken since NNN".
- The status board's Building line says what each build would be if merged next, and "waits on NNN". "Needs sync" means a real conflict only.

**Under the hood**
- `board/version.js` holds `game: null, build: null`; an unstamped board shows `dev`, and the lab refuses to file results from it. `tools/stamp-version.js` counts from `releases/BASE.json` and fetches the history it needs itself.
- Each brief adds `releases/NNN.json` (its identity) and `changelog/NNN.md`. `tools/check-release.js` replaces `check-build-number.sh`. `tools/waits-on.js` posts the `waits-on` status on every open pull request (pull request events, every push to `main`, hourly).
- One generated test list: each test declares its counts in a `// @test` line, and `tools/run-tests.js` runs them for `checks`, the release run and night checks. 13 test files the old release list missed, `test_rematch.js`, `test_page.js` (run nowhere before) and the lab and status tests are now in every run where they belong; night checks pick up a new brain's test by themselves.
- The release decision uses a game key; the lab's plan job stamps once and passes the version to every later job. The default opponent moved from `app.js` to `brain.js`. A build's branch no longer carries the results index.
- The live site has the assembled changelog (`changelog.html`) with the version table.

**Flags:** closes F029-2 and F031-1.

## v3.20.00 · Build 25 — Brief 029, Rematch, a clean New game after the end, Lineup Reset (26 Nov 2026)
Rule set: none changed (v3.10 stays the newest). Default brain: Brain 8 (unchanged). Game version **v3.20.00** (YY: a new screen; brief 026 took v3.18.00 and brief 028 v3.19.00, in the order the Editor merged them). UI: Approved UI v7.

**What a player will notice**
- The end-of-match sheet has **New game** as the big button, with **See field · Copy record · Rematch** under it.
- **Rematch** opens a sheet with three Yes/No choices: Same lineups, Same sides, Same dice (all Yes each time). One tap on **Start rematch** replays the match exactly: same rule set, format, brains, lineups and seed.
- Same sides: No swaps ends; the end that moved first moves first again. A coin-toss match always tosses again. Same dice: No shows the new seed before you start, with a copy button.
- Same lineups: No sends human sides to the Lineup screen, starting from the lineup just played; the top arrow goes back to the rematch sheet. Bots draw again from their mix.
- **New game after a finished match no longer asks "Abandon the match in progress?"**, and the finished match is no longer re-filed as Abandoned (it happened after Continue and a reload). Home no longer offers Continue for a finished match.
- The Lineup screen's bottom **Back is now Reset**: it clears every unit (the Flagkeeper stays). The top arrow still goes back.
- On a phone, the end and rematch sheets take the bottom of the screen in place of the (unusable) action buttons.

**Under the hood**
- `app.js`: `rematchOf()` builds the new match from the finished match's own record (new id, `actions: []`); `startRematch()`; a coin-toss rematch still takes draw 0 so later rolls keep their draw numbers. `startMatch()` records each bot side's mix as `match.mix` (display only).
- A match that ends clears the saved live match (this device and the database); Continue keeps one match in memory; New game never files a match Matches already holds as finished. Abandoning now also clears the database's live match.
- `test_rematch.js` (49 checks, headless browser) in the checks; `sims/shots_029.js` makes the screenshots.

**Flags:** opened and closed F029-1 (names when ends swap, as built); opened F029-2 (version numbers with several pull requests open).
## v3.19.00 · Build 24 — Brief 028, rule set v3.10: Arrow Storm 1.5 times, minimum damage 0.5 (24 Nov 2026)
Rule set: new **v3.10** (v3.9 with Arrow Storm 1.5 times a normal shot and minimum damage 0.5), the new-game default. Default brain: Brain 8 (unchanged). Game version **v3.19.00** (YY: a rule change; Brief 026 took v3.18.00 first).

**What a player will notice**
- Arrow Storm hits for 1.5 times a normal shot (was twice), still ignoring Dodge. A full-health Light Ranged (12) survives a clean Storm on 1.5 health instead of being removed from range.
- The Storm's description says "1.5 times a normal shot. Dodge doesn't count." on v3.10 (older rule sets still say "Twice").
- No hit, pull or special is rounded up to a whole point any more: the smallest is 0.5. Options shows "Minimum damage 0.5". It almost never comes up (about 1 hit in 700).
- 5v5 games fight sooner and end on the clock less often (23% of Brain 8 games, was 44%). 7v7 plays much as before.
- Older rule sets play and replay exactly as before.

**Under the hood**
- `data.js`: preset v3.10 (two numbers). No engine, bot or screen code changed.
- `test_v310.js` (78 checks) in the checks. `test_brain8.js` 3b now takes its set-up from the Storm's own number; `test_route.js` and `test_fields.js` no longer assume v3.9 is newest.
- Lab: new measure `mindamage`. Run `storm-v310` (study, 4,000 games, v3.9 against v3.10 on the same seeds).

**Baseline** (Brain 8 mirrors, 1,000 games each; tiebreak wins apart)

| | Holder KO | Pull KO | TKO | Tiebreak win | Draw | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|
| 5v5 v3.9 | 4.6% | 42.2% | 8.9% | 37.5% | 6.8% | 44.3% | 42.2% | 18.5 | 53.5% |
| 5v5 v3.10 | 6.4% | 58.7% | 11.5% | 21.4% | 2.0% | 23.4% | 58.7% | 14.4 | 41.9% |
| 7v7 v3.9 | 4.3% | 65.8% | 19.0% | 10.1% | 0.8% | 10.9% | 65.8% | 15.5 | 44.6% |
| 7v7 v3.10 | 4.8% | 63.9% | 18.1% | 11.6% | 1.6% | 13.2% | 63.9% | 16.3 | 49.2% |

**Flags:** carries out F022-9 (Arrow Storm half); opened F028-1, F028-2 (5v5 first mover at 41.9%), F028-3.

## v3.18.00 · Build 23 — Brief 026, no rule change: the specials flow, Approved UI v6 (23 Nov 2026)
Rule set: none changed (v3.9 stays the new-game default). Default brain: Brain 8, unchanged. UI: **Approved UI v6** (the specials) on top of v5 and v4. Game version **v3.18.00** (YY: new screens; Brief 020 took v3.17.00 first).

**What a player will notice (phone and desktop)**
- **One tap warms up a special**, like Brace: no confirm step. The button turns dashed gold and the unit bar says "Fires next turn · no attack or brace". **Undo takes a warm-up back** (Stamina and Command too).
- **The Special button has five looks** and no state bar: white (unused), dashed gold (warming up), gold (charged), grey (used), yellow-grey (can't warm up this turn). A used, warming or blocked special can be tapped for its reason.
- **Tapping a charged special opens the special row:** the special big and gold where Attack sits ("2 targets", "No targets", the reason it can't fire, or "−1 Stamina" once the next tap fires), **Warm up** beside it (warm up again instead of firing; the big button then greys "Warming up instead"), and **Cancel**. One target opens its sheet at once.
- **"Tap a target"** replaces "Tap a red ring". No target: "No targets available · move" (or just "No targets available" with no moves left). Reasons never show unit codes ("Ended its turn", not "LM has ended its turn"); the Evade hint names the unit in full.
- **A new gold special sheet** for every special, one target included: the attacker with its Strength and the multiplier (always, ×1 too) and "Sure hit", then one short row per target with its damage, HP, its own modifiers and its HP bar. A modifier the special ignores is struck through (Arrow Storm's Dodge, Bullseye's Armor with Pierce). It is shorter: about 87 px for one target (was 137).
- **A killing Pick Off now warns of a set spear** (the red spear pill on its row and the badge on the field), and of a Mark. The engine deals exactly that amount (checked).
- **Brace button:** solid charcoal when braced this turn, dashed when braced last turn (the dots are gone).
- **Not enough Command:** when only the side's Command is short, a special now says "Not enough Command" instead of "Not enough Stamina".
- **No unit codes in sentences (F026-2, 25 Nov):** every greyed-out button's reason (Attack, Reach, Brace, End unit) is worded like the specials' ("Ended its turn", "Reloading this turn"). The field key names units in full ("Heavy Anti-Cavalry is braced.", "Where Light Melee can move this turn."). Desktop's unit list and the deploy chips keep their codes.
- **The special sheet shows the right parry (F026-1, 25 Nov):** when an Arc Hit kills the first braced Heavy Melee in its arc and a second one survives, the sheet now shows the second one's parry in its row and "Parry: you take 2", as firing does.

**Under the hood**
- 25 Nov, the Editor's rulings: `engine.js` `specialPreview` picks the parry as `doSpecial`'s own loop does: the first braced Heavy Melee in the arc that survives its hit (display only; replay hashes identical). `app.js`: `SP_WORDS` words every button's reason and the Evade hint, `named()` swaps leftover unit codes for names (refusal toasts too), and the key lines use `UI.unitName`. Tests: `test_spengine.js` 24 checks (the flag's position, 400 seeded Arc Hits with two braced Heavy Melee), `test_spflow.js` 61 checks (no unit code in any reason, pill or key line).
- `engine.js`: `warmupBlock` and `fireBlock` return "Not enough Command" when the unit has the Stamina but the side lacks the Command. A returned message only: every preset and brain replays with identical hashes.
- `app.js`: the special row, one-tap warm-up, `"warmup"` added to Undo, the wording table (`SP_WORDS`), the reason pill, the new sheet. Retired: the warm-up confirm (`ui.sheet.kind === "warm"`), the state bar, desktop's warm-up line and the "No target in range · fires next turn" note. `ui.js`: `specialSheet()` reads the rows, struck modifiers, kill pills and parry from the engine.
- New checks: `test_spflow.js` (the flow in a browser, phone and desktop), `test_spengine.js` (the message split; only Evade cards are told they may only evade; a killing Pick Off's spear against the sheet over 400 seeded positions). `test_phone.js` updated for the retired confirm and bar; `test_reasons.js` now expects "Not enough Command" where only Command is short.

Flags: opened F026-1 to F026-3 (`flags/026.md`); on 25 Nov F026-1 and F026-2 fixed, F026-3 closed (kept as built).

## v3.17.00 · Build 22 — Brief 020, Brain 9: victory values, spent opening, per-format settings (23 Nov 2026)
Rule set: none changed (v3.9 stays the newest; Brain 9 measured on v3.9). Default brain: Brain 8 (unchanged). Game version **v3.17.00** (YY: a new brain; brief 018 took v3.16.00 first).

**What a player will notice**
- A new opponent in the brain list, **"Brain 9 (plays to finish)"**. In the last 5 turns it values how the game is likely to end (finish 3, win on the clock 1, draw 0, loss -1). When it leads it keeps attacking instead of sitting on the lead, and fewer games run down the clock: Brain 9 against Brain 9 ends on the turn limit in 27% of 5v5 games and 8% of 7v7, against 41% and 13% for Brain 8 (1,000 games each).
- It plays Brain 8 about even at 7v7 and wins fewer 5v5 games, but more of the ones it wins are finishes, so it scores more by the Editor's table (+0.78 against +0.54 a game at 5v5).
- Its own tables on the Opponent screen: "Victory" (the five values, an on/off switch and three numbers) and "Opening". With both switches off it plays exactly like Brain 8.
- "Spend the opening Command" is there but **off**. Switched on, it uses spare first-turn Command (so a first turn of 5 and of 8 play differently), but in testing it lost to Brain 8 and handed the first mover most 7v7 games.
- Watch links carry Brain 9's settings, including a value for one format only (`brain9:tempoSecond.5=0`).

**Under the hood**
- `bot.js`: Brain 9's reading (`victory9Context`), its expected ending (`victory9Detail`, `finishChance9`, `attack9`, `outlook9`, `guards9`), finished games by the values (`endValue9`), the spent opening (`spend9Cost`) and per-format values (`forFormat9`). Nothing is remembered between turns. Brains 5 to 8 unchanged (same hashes).
- Lab: new always-on measure `victory` (late behind/ahead, guards, the Editor's points, Command used on turn 1). The lab self test now fails if two measures share a column name (the first version of `victory` clashed with `clock`'s `late_ahead_turns`).
- Runs: `brain9-screen`, `brain9-settings-screen`, `brain9-moveorder-screen`, `brain9-confirm`, `f022-8-tiebreaks`, `brain9-moveorder-confirm`.
- `test_brain9.js` (44 checks) in the checks and night checks.

**Flags:** opened F020-1 to F020-5; F020-4 applied (spent opening ships off); evidence added to F022-8.

## v3.16.00 · Build 21 — Brief 018, no rule change: turn cue, hot-seat views, field zoom, match log (23 Nov 2026)
Rule set: none changed (v3.9 stays the new-game default). Default brain: Brain 8, unchanged (Brief 022). UI: Approved UI v4 screens on top of v5. Game version **v3.16.00** (YY: new screens and a new setting; Brief 022 took v3.15.00 first).

**What a player will notice**
- **Turn cue (every game: hot seat, against the bot, watch and replay):** a tag hangs from the scoreboard on the mover's side, "NORTH PLAYS" / "SOUTH PLAYS" (and "… DEPLOYS"), for the whole turn; it slides away when the turn passes. On desktop it hangs under that side's name in the scoreboard.
- **Hot-seat view** (Settings step and the in-match Options menu): **Handoff** (as before), **Flip** (the field spins so the mover's flag is at the bottom), **Face to Face** (phones only: phone flat between you, the screen turns to face whoever is playing; the field never moves).
- **Field zoom on every format:** pinch, or the new zoom button under hex names (phone: in = the field's width, out = the whole field, starts zoomed in; desktop: in = 100 px hexes, out = the whole field, starts zoomed out; pinch to 120 px). **Deployment** shows the deploying side's half of the field, on phone and desktop alike. **Clicking the space around the field** lets go of the tapped unit. Drag to pan. A touch that moves more than 8 px never taps; a second finger cancels a drag. Desktop: mouse wheel, drag, + and −.
- **Zoomed out (hexes under 50 px), tokens show icons only**; tap a unit for its HP. 9v9 and 13v13 can be zoomed to fit or to 60 px hexes.
- **Hex names sit in the middle of the hex**; the hex-names button moved to the right edge, above zoom.
- **Match log:** on a phone, a new top-right button swaps the field for the log; on desktop it is a panel on the field's left (beside the field at 1200 px and wider, with a Hide button; over the field on narrower windows), opened from a button at the field's top left; the field keeps its place when the panel opens or closes (newest turn on top, each turn in play order, one row per action with Stamina, damage, HP before → after, OUT, Parry, set spear, holder and flag; tap an attack to see its sum). Options → Match log shows the same rows; the side column's Recent list is gone.

**Under the hood**
- `engine.js`: a display-only list `st.events` beside `st.log`, one entry per log line, with the facts the log rows need. Not enumerable, so it is never copied, saved, hashed or read by the rules, brains or lab. `st.log` is word for word unchanged; every preset and brain replays with identical hashes.
- `app.js`, `index.html`, `skin.js`: zoom, gestures, the three views, the tag (text colour picked by contrast in the skin), the log. The view is kept on the match (`match.view`), never in the options the engine reads.
- New checks `test_events.js` and `test_hotseat.js` (headless browser); `sims/shots_018.js` makes the screenshots.

**Fixed in review (the Editor, 22 Nov):** the field could jump to North's end (deployment always opened on North; zooming after scrolling lost your place; some turns jumped to the top): the field's position inside its scroll area was read as "not a number". The tag now stays all turn; "zoom in" goes to 100 px hexes; the desktop log is a left-side panel (F018-6).

On a phone the match log's header sits in the middle, between the Options button and Show field, and stays put while the rows scroll.

**Flags:** opened F018-1 to F018-6 (`flags/018.md`); closed F018-1 to F018-5 (the Editor, 22 and 23 Nov); F018-6 tabled.

## v3.15.00 · Build 20 — Brief 022, Brain 8: holder joins, safe approach, warmed-special respect, opening tempo (22 Nov 2026)
Rule set: none changed (v3.9 stays the newest; Brain 8 was measured on v3.8). Default brain: **Brain 8** (the Editor, 21 Nov, F022-5). Game version **v3.15.00** (YY: a new brain; briefs 017 and 025 took v3.13.00, v3.14.00 and v3.14.01 first).

**What a player will notice**
- **The computer opponent is now Brain 8** in a new match (it was Brain 5; Brain 5 stays in the list).
- A new opponent in the brain list, **"Brain 8 (safe approach)"**. When the enemy is down to its flag holder and the race is safe, its own holder joins the attack, so games end instead of running down the clock. It plays Brain 5 even, but in Brain 8 vs Brain 8 games far fewer reach the turn limit (5v5 46.5% against 64.2%; 7v7 12.5% against 40.3%, 1,000 games each).
- Its own table on the Opponent screen: four behaviours you switch on (1) or off (0), the numbers they use, and two **opening sliders** (moving first, moving second) from −1 (sit back) to +1 (attack). It ships pushing when it moves second (+1) and as Brain 5 when it moves first (0): in 7v7 that brings the first mover's share of decisive games from 34.7% to 43.7% without changing 5v5.
- Two behaviours are there but **off**: "Safe approach" (don't end a turn where the enemy strikes first) and "Respect a warmed special" (step out of or brace against a warmed-up special). Switched on they made it lose to Brain 5.
- Watch links carry Brain 8's settings, negative slider values included.

**Under the hood**
- `bot.js`: Brain 8's reading of the board (`approach8Context`) and its costs (`approach8Cost`), worked out each time it plans; nothing remembered between turns. With all four switches off it plays exactly like Brain 5 (same `brainhash`). Brains 5, 6 and 7 unchanged.
- Lab: new measures `firstloss` (first unit and first archer lost, first strike) and `brain8`; `sims/trace022.js`; `sims/lab/report022.js`. Runs: `brain8-screen`, `brain8-sweep`, `brain8-confirm`, `brain8-tempo-confirm`.
- `test_brain8.js` (38 checks) in the checks and night checks.

**Measured:** on v3.9 at the shipped settings Brain 8 loses to Brain 5 by 5 to 7.5 points in three of four matchups (mostly tiebreaks; F022-8). FD49-3's Command and Arrow Storm grid is in the brief's Report (F022-9).

**Flags:** closed F47, F022-5, F021-3 (F48 recorded). Opened F022-1 to F022-9. F41 stays open (next step F022-1).

## No game version — Brief 027, tooling: lab plumbing, fewer jobs (22 Nov 2026)
Nothing in the game changes (`board/` untouched). Every game the lab plays is the same.

**What the Editor will notice**
- A results pull request runs `checks` once (was twice), and no play link, night checks or lab run. It still merges itself.
- A release run's checks take 5 machines instead of 16; every check is still listed by name in `tables/checks.csv`.
- The status board no longer starts after every finished checks, night-checks or lab run (about 40 short runs an evening). It still updates hourly, on pull request events, on pushes and from Refresh.
- Main's play link is only republished when a merge changes the board.

**Under the hood**
- New `sims/lab/lab_key.sh`: the delivery and the refresh start `checks.yml` themselves only when the workflow's own token is in use (the Editor's key can read `GET /user`, the workflow token can't).
- `lab.yml` release checks: the 12 quick checks run in one job from `sims/lab/release_quick.txt`.
- `play-links`, `night-checks` and `lab` skip pull requests from `lab/**` branches (a job condition); `play-links`' queue moved onto its job so a skipped run can't cancel a waiting publish.
- New checks `sims/lab/test_deliver.js` and `sims/lab/test_workflows.js`, run in `checks`.

**Flags closed:** F024-1, F024-2, F024-3, F024-4. **Opened:** F027-1 (ASK).

## v3.14.01 · Build 19 — Brief 025 follow-up, no rule change: a special's Strength never struck (21 Nov 2026)
Rule set: none changed. Default brain: Brain 5. UI: v5. Game version **v3.14.01** (ZZ: a screen fix).

**What a player will notice (phone)**
- A special's preview shows Strength × multiplier with nothing struck through, even when Reach or Half Strength changed the Strength first: Javelin from 2 hexes reads `7 ×2` (was `8` struck, `7 ×2`). The numbers add up to the damage shown; the key still says why the Strength changed.

**Under the hood:** `ui.js` `phoneSpecialStats()`; a new `test_ui.js` check (fails on Build 18). Desktop unchanged.

**Flags closed:** F025-1, F025-3, F025-4 (the Editor, 21 Nov).

## v3.14.00 · Build 18 — Brief 025, no rule change: phone fit, Approved UI v5 (21 Nov 2026)
Rule set: none changed (v3.9 stays the new-game default). Default brain: Brain 5, unchanged. UI: **v5** (Approved UI v5, phone only). Game version **v3.14.00** (YY: new screens).

**What a player will notice (on a phone; desktop is unchanged)**
- **More field.** With a unit tapped the field gets 402 px of a 665 px screen (was 293), and about 310 to 330 px under an attack, special or flag-pull preview (was about 125).
- **No title bar in a match.** The scoreboard alone sits at the top. The menu button moves onto the field, top left; the hex-names button sits on the right, lower down.
- **The unit bar keeps one height** whatever you tap, so the field never jumps. It reads "Tap a unit" when nothing is tapped. A previewed move's dangers and costs show as chips beside the name; the route (C9 → C10) shows on the right. Tap the token or name for the unit's card, or the handle on top for the key. The "Pull up for the key" tab on the field is gone.
- **One compact sheet** for attack, special and flag pull. It replaces the unit bar while it's open: both full names, HP bars under them with the two hexes between, modifiers under the bars, the outcomes, then a bracket (or a line) showing which outcomes bring a set spear, a Mark or "Flag falls". A special's Strength reads "9 ×1.75". Tap a name in the sheet for that unit's card; closing it brings the preview back.
- **Flag pull** uses that sheet (no more dice grid), with the red **Pull** button in the action panel like Attack.
- **Warming up** shows "Fires next turn · no attack or brace" in the unit bar (two lines beside a long name, never cut off); the button reads "Warm up Arrow Storm". A charged special with no target says "Warm up Arrow Storm again" and "No target in range · fires next turn". Action buttons are 48 px tall and their labels never wrap; the Special button's state bar sits under its name.
- **The menu and hex-names buttons hide** while a sheet or the key drawer is open, so nothing covers them. A preview scrolls the field so the attacker and every target sit above the sheet, even from the last rows.

**Under the hood**
- `index.html`, `app.js`: a phone-only layout under 900 px. The desktop layout (900 px and wider) is untouched: screenshots at 1280 × 800 are pixel-identical to Build 17's.
- `ui.js`: `pullPreview()` (the pull sheet's numbers, read from the engine's pull) and `phoneSpecialStats()` ("9 ×1.75"). No engine change; every preset replays identically.
- New check `test_phone.js` (headless browser at 393 × 665), run on GitHub beside `board_check.js`; new rows in `test_ui.js`.

**Flags closed:** F017-1, F017-2 (accepted by the Editor, 20 Nov), F017-4, F025-2, F025-5 (this build). **Opened:** see `flags/025.md`.

## v3.13.00 · Build 17 — Brief 017, rule set v3.9: move and range preview, Approved UI v3 (20 Nov 2026)
Rule set: **v3.9** (new, the new-game default): v3.8 plus switch `routeRule211` (Game Laws 2.11). Default brain: Brain 5, unchanged. UI: **v3** (Approved UI v3). Game version **v3.13.00** (YY: new screens and a routing rule).

**What a player will notice**
- **Tap a move hex once to see the move before it happens:** the route the unit will walk (a blue line with an arrow), a faded copy of the unit where it will end, and badges for anything on the way: a Mark that stops it, a set spear that hits it, the Stamina tackle costs. Tap again, or press the new blue **Move** button, to go. Tapping another hex previews that one; tapping elsewhere cancels.
- **v3.9 moves walk a route.** The engine picks the cheapest route; if that route enters an enemy Mark before your hex, the move stops there (the preview shows it in grey, dashed, beyond the stop). It never takes a longer way round to avoid danger: take shorter steps for that. Set spear can now hit a unit on the way, not only at the end.
- **Range outlines:** tapping a Ranged or Anti-Cavalry unit outlines what it can hit from where it stands, and from the end hex while you preview a move. A Heavy Ranged that would have no Stamina left gets a "no attack after" badge instead. A special that is ready to fire shows its own range in a gold double line.
- **Tap an enemy** on your turn: its moves on its next turn (orange), its range, its special if it can fire next turn (plum), and four orange marks round each of your units it can hit now.
- **Attack preview:** the attacker's Evade hexes show on the field, and pills under the killing outcomes say what taking the hex brings (set spear damage, a Mark).
- **New look:** neutral field zones with pitch lines (deployment arc, goal circle, halfway line), the flag's HP in a pill on the flag hex's outer edge, a charcoal braced ring, red hatching beside every loaded braced Heavy Anti-Cavalry, gold/plum warm-up rings, numbers in IBM Plex Sans (Plex Mono is gone), buttons in the order Attack, Reach, Special, Brace. A pull-up **Key** (bottom-left of the field) lists only what is on the field now, one line each. The flag pill stays visible above a holder. Desktop: hover a move hex to preview, click once to move, Escape cancels.
- Older rule sets and saved matches move exactly as before (the move jumps).

**Under the hood**
- `engine.js`: `route()` (rules 1–4 of 2.11 and the walk), and read-only `canAttackAfter()`, `rangeHexes()`, `evadeHexes()`, `killConsequences()`, `enemyPreview()`. On v3.9 the move itself walks the very path `route()` names, so the preview and the move can't disagree. The move hexes offered are unchanged (`reachMap`).
- `bot.js`: plans already play every move through the engine; one look-ahead now reads where the unit really ended (it can stop short), which only differs on v3.9.
- New check `test_route.js` (the brief's set-ups, each mirrored; the preview agrees with the move on 1,000 random legal moves). New script `sims/route_bot.js` (the Bot-minimum counts).

**Flags closed:** none. **Opened:** see `flags/017.md`.

## No game version — Brief 024, tooling: the lab shares GitHub's machines (20 Nov 2026)
Nothing in the game changes (`board/` untouched). Every game the lab plays is the same.

**What the Editor will notice**
- In the daytime, pull request checks wait less: a lab run takes 15 of GitHub's 20 machines when the repository is quiet, 10 when it is busy, 5 for a big run when busy. At night (11 pm to 7 am ET, or after the night checks) it takes all 20.
- A lab run can be rushed: the new "rush" box when starting it by hand, or the `lab: rush` label on a pull request.
- A new push to a pull request replaces its older lab run instead of queueing behind it.
- The status page and `BOARD.md` show a Queue line ("Queue: 12 jobs waiting, oldest 43 min · lab using 9 of 20", or "Queue: clear").
- When GitHub is jammed, Code may offer to run checks or a small screen in its own session, and asks you first every time.

**Under the hood**
- New `sims/lab/capacity.js` and `capacity.json`; `lab.yml` uses them for each wave and the release checks.
- Big daytime runs play in two waves; the second chooses its share again. Same parts, same games.
- New `sims/lab/queuelog.js`: one line per run in `queue/queue-log.csv` on the `status` branch.
- New check `sims/lab/test_capacity.js`, run in `checks`.

**Flags closed:** none. **Opened:** F024-1 to F024-4 (all ASK).

## v3.12.00 · Build 16 — Brief 014, rule set v3.8: one field per format, and the hot-seat snap (20 Nov 2026)
Rule set: **v3.8** (new, the new-game default): v3.7 plus switch `fields` and `game.deployRadius5: 2`. Default brain: Brain 5, unchanged. Game version **v3.12.00** (YY: a new rule set; brief 019 took v3.11.00 and Build 15 first). The brief planned the rule set as v3.7; brief 011 took v3.7 first, so it is v3.8.

**What a player will notice**
- **5v5 has its own small field** on v3.8: 103 hexes, 7 columns (A–G), flags D3 and D15. You deploy **two rings** round your flag (19 hexes, the flag hex included for one unit).
- **7v7 plays on the rounded 147-hex field** on v3.8: the old field plus 8 corner hexes (B2, H2, B17, H17, A4, I4, A16, I16). Flags and the 3-ring deploy area as before.
- **Human vs human on a phone:** each time the turn passes, the field scrolls to the side to move's own end (North: the very top, South: the very bottom). Also on the first turn after the start cover. Not against the bot, not during deployment, not when the whole field fits on screen.
- Older rule sets, and old saved matches, play and replay on the old 139-hex field exactly as before.
- 9v9 and 13v13 still say "come later"; their fields are in the data for brief 012.

**Under the hood**
- New `board/fields.js`: the five fields as data (legacy, 5v5, 7v7, 9v9, 13v13), checked hex for hex against `briefs/014-fields.json`.
- `engine.js`: the field is no longer built once at the top. Each field's geometry (hexes, neighbours, distances, straight lines, goal zones, flags, centre hex) is built from the data, with positions worked out from the middle column (Game Laws 2.4; on 7 and 11 columns this is the opposite of the old column-index rule). Every rule reads the match's field (`fieldOf(st)`); a v3.8 match records which field it plays on. The old exports (`E.dist`, `E.FLAG`, …) stay as the legacy field for old tests.
- `bot.js`, `app.js`, `ui.js` and the lab read the match's field; the fixed centre "E10" became the field's centre hex (D9, E10, F12, G13). The drawing's size comes from the field.
- Lab: a `fields` measure (field played, units deployed outside their area, units started on their flag).
- New check `test_fields.js` (the data, deploy areas, gaps, goal zones, symmetry, the turn-1 design rule, the rules the brief lists on the 7-column field, and Brain 5 on both new fields).

**Flags closed:** none. **Opened:** F49 (the hot-seat snap can't show a whole 5v5 half on a 390 × 844 phone), F50 (5v5 on v3.8: the first-mover collapse is gone, but far more turn-limit games).

**Baseline** (Brain 5 mirror, balanced, 1,000 games per format, same seeds as v3.7; full table in brief 014's Report):
- 5v5: ended on the turn limit **61.9%** (v3.7: 35.1%), pull KO 23.5% (44.0%), first mover's share of decisive games **58.0%** (3.2%). Likely the smaller deploy area; not isolated.
- 7v7: ended on the turn limit 44.2% (42.7%), pull KO 39.4% (41.6%), first mover's share 31.4% (29.0%): no change beyond the noise.
## No game version — Brief 023, tooling: status page redesign, Needs sync, a Refresh that rebuilds (20 Nov 2026)
Nothing in the game changes (`board/` untouched).

**What the Editor will notice**
- The status page (https://productofdefiance.github.io/Flagfall/status/) has the approved design: a dark header, four tiles (On main, Building, Nightly checks, Flags), then Builds, Results, Chats, Flags and a Key. One layout for phone and computer.
- Every mark has an icon and a word, never colour alone: Review, Ready to merge, Needs sync, Heads up / On hold, Broken, Running, Needs an answer, Passing, Merged.
- A build that conflicts with `main`, or has fallen behind it (lab results aside), shows **Needs sync** instead of Review or Ready to merge, with "Your move: type "sync" in its Code chat". `BOARD.md` says "needs sync" in place of "Ready".
- Results show the share of games that ended on the turn limit, 5v5 and 7v7, read from each run's own table. `BOARD.md` uses the same short line.
- **Refresh**: with a key saved on that device, it rebuilds the board (about 1 to 3 minutes) and redraws when the new one lands. Without a key it re-reads the latest board. "Set up one-tap rebuild" explains making the key. The page also re-reads by itself every 5 minutes while open.

**Under the hood**
- New `sims/status/page.js`: draws the page, in Node when the board is built and in the browser when a newer board arrives; holds the Refresh logic.
- `board.json` gains the structured facts the page draws (builds, results with their two shares, flags with ~300 characters of issue, chats, tiles). The `board` text and every old field stay.
- The status page publishes in its own concurrency group with a retrying push (F021-2), and waits for a running play-link publish before pushing.
- A run started by hand (or by Refresh) always publishes, so the "Updated" time moves.
- New checks in `test_board.js` and `test_page.js` (no network).

- **Flags** (the Editor's design): each row is name and date, the status pill, then the issue on its own full-width line as a two-line preview. Tap a row to open the whole issue and its "Resolved in / next step" text; tap again to close.
- **Builds** has a Ready to start group between Building and Waiting.
- The set-up panel asks for a 90-day key.
- `play-links.yml` retries its push, so a status publish can't make a play link miss an update.

**Flags closed:** F021-2, F023-1, F023-2, F023-3.

## No game version — Brief 021, tooling: status board, chat log, flag and version numbering (20 Nov 2026)
Nothing in the game changes (`board/` untouched: no game version, no build number).

**What the Editor will notice**
- A **status board**: type "status" in any chat, or open https://productofdefiance.github.io/Flagfall/status/ on a phone. It shows what's on `main`, results from the last day, open flags (`!` = waiting on you or the chat), every brief (building, ready to start, waiting on what, merged) and the open design chats. GitHub keeps it current, hourly and on every pull request change.
- Briefs now say only the **size** of the version bump (X, YY or ZZ). Code takes the actual number just before marking its pull request Ready, so two builds can't expect the same number.
- New flags go in a file per brief, named **F021-1, F021-2, …**, so two builds can't take the same flag name.
- Two pull request labels: `review: merge` and `review: hold`, shown on the board.

**Under the hood**
- `sims/status/board.js` (builds the board), `sims/status/test_board.js` (run in `checks`), workflow `status-board.yml`, branch `status` (the board and `chats/`). `play-links` now leaves `status/` alone on gh-pages.
- `CLAUDE.md`: `status`, `sync`, `handoff`, flags and version rules rewritten. `briefs/TEMPLATE.md`: size-only Game version, new `Waits on` row.
- Flags opened: F021-1 (ASK), F021-2, F021-3. None closed.

## v3.11.00 · Build 15 — Brief 019, Brain 7: know the lead, keep it, storm together (20 Nov 2026)
Rule set: none changed (v3.7 stays the newest). Game version **v3.11.00** (YY: a new brain; brief 011 took v3.10.00 and Build 14 first). Brain 7 was built and measured on v3.6; it inherits Brain 5's specials play on v3.7, which these runs didn't measure. Brain 5 stays the default.

**What a player will notice**
- A new opponent, **Brain 7 (keeps its lead)**, on the Opponent and Teams screens. When it is ahead on units it stops throwing units away one at a time, gathers its spare units near your holder and attacks it with two or three at once. When you have only your holder left, its own holder may come forward too, but only if yours can't reach its flag first. When it is behind, it pulls its units together while there is time, then commits everything late.
- On the Opponent screen, Brain 7 has a **Lead** table: five behaviours switched on with 1 and off with 0, and the numbers they use. With all five off it plays exactly like Brain 5.
- Watch links can now carry a brain's changed settings, so games from a lab sweep open and play on the board.
- Brain 5, Brain 6 and every older brain and rule set play exactly as before.

**Under the hood**
- `bot.js`: Brain 7 is Brain 5's planner plus a reading of the board made once per plan (start of the turn and after each roll): the lead (units other than the holder, by unit cap and HP left), ahead or behind, storm or hold, whether to wait before striking the holder, whether to regroup, and the holder race check. It adds value terms and two attack costs; no "on turn N" rules and nothing carried between turns. One setting the brief didn't name, **Press the holder**, was needed: without it Brain 7 gathered round a braced holder and then waited (F43).
- `brain.js`: Brain 7 and its labels. `watch.js`: `n=brain7:stormLead=1` style brain settings in watch links. `app.js`: the Lead table.
- Lab: three new measures on every run (`lead_lost`, `lead_unused`, units lost alone or together and holder strikes solo or group), positions scored per side-turn in `timing`, a `brain7` measure (how often each behaviour was active, and lone losing attacks for any brain), `seed_as` in job orders so many matchups share one deal. `sims/lab/report019.js` builds the Report's tables.
- New checks: `test_brain7.js` (all off = Brain 5, the five positions, legal play) and `sims/lab/test_lead.js` (the new measures on five saved games, checked by hand).

**Flags opened:** F43 to F48 (renumbered: brief 011 took F38 to F41 and the man-advantage flag F42). **Evidence for:** F10.

**Results (34,000 games):** Brain 7 does not pass. It loses to Brain 5 at balanced 5v5 (45.6%) and all-Light 7v7 (45.6%), ties at 7v7, and leaves leads unused about as often at 5v5 (24.0% vs 26.9%), but mirror games end on the clock far less (26.6% vs 57.9% at 5v5, 17.6% vs 40.4% at 7v7), almost all from the holder joining the storm. Settings review (52,000 games): only the lead weight moves results; at 0 Brain 7 takes 52.1% of balanced 5v5 games against Brain 5.

## v3.10.00 · Build 14 — Brief 011, rule set v3.7: special attacks (20 Nov 2026)
Rule set: **v3.7** (new, the new-game default): v3.6 plus switch `specials`. Default brain: Brain 5, now using specials on v3.7 only. Game version **v3.10.00** (YY: a new rule set).

**What a player will notice**
- Every foot unit has one special attack a match, on its own button after Attack: **Arc Hit** (Heavy Melee), **Pick Off** (Light Melee), **Bullseye** (Heavy Ranged), **Arrow Storm** (Light Ranged), **Skewer** (Heavy Anti-Cavalry), **Javelin** (Light Anti-Cavalry).
- Tap it to **warm up** (1 Stamina, then no attack, pull or brace that turn; moving and swapping are fine). Next turn the button turns gold: tap it, pick a red ring and **Fire**. If you don't fire that turn it goes back to unused.
- A warming unit has a **gold ring with a soft glow** on the field, yours and the bot's.
- The special's preview shows **one exact number** (no dice), the extra targets underneath (Arc Hit, Skewer), and Arc Hit outlines its 3-hex arc.
- The unit card has a **Special** section with its status (Unused, Warming up, Used). The log reads "HM warms up Arc Hit at E9." and "HM fires Arc Hit: …".
- No special can hit a flag hex or its holder. Older rule sets play exactly as before.

**Under the hood**
- `engine.js`: `warmup` and `special` actions, the special's state on each unit (only under the switch), exact previews in `options().special`, reasons in `blockReasons().special`. All sizes in `data.js` (`specials` block, `game.warmupCost`).
- `bot.js` / `brain.js`: Brain 5 (and Brain 6) warm up when a target will likely be in reach next turn, fire when it beats the other choices, and fear the enemy's warmed-up specials. New settings: Use specials, Warmed special's worth, Warm-up reach slack, Warm-up cost, Special margin, Warm-up moves tried. Read on v3.7 only: brain hashes on every older rule set match `main`.
- Lab: a `specials` measure (uptake, lapses, kills, damage vs the normal hit, hits on braced units, actions where both sides could win), and job orders may now change rule numbers for a sim-only copy (`"set"`).
- New check `test_v37.js` (180 checks); `test_invariants.js` now plays Brain 5 games too, so specials are in play.

**Flags closed:** none (F20 gets its new double-knockout check, stays closed). **Opened:** F38 (Skewer's second hit: full hit or Reach −1?), F39 (move order decides balanced 5v5 under specials), F40 (Skewer almost never fires).

**Baseline** (Brain 5 mirror, balanced, 1,000 games per format, same seeds as v3.6; full table in brief 011's Report):
- 5v5: ended on the turn limit 34.3% (v3.6: 56.7%), pull KO 41.3% (26.3%), first mover's share of decisive games **5.3%** (38.6%): see F39.
- 7v7: ended on the turn limit 41.7% (44.8%), pull KO 41.6% (38.3%), first mover's share 31.6% (46.9%).

## v3.09.01 · Build 13 — Brief 016, stall logging (lab only) (19 Nov 2026)
Rule set: none changed (v3.6 stays the newest). Game version **v3.09.01** (ZZ: lab tooling, nothing about how the game plays changes; brief 015 took v3.09.00 and Build 12 first).

**What a player will notice**
- Nothing on the board changes.
- Every lab run's summary now has three **Stalls** lines: when fighting starts and stops on average, how many quiet side-turns a turn-limit game ends with, and the share of turn-limit games whose last damage came 5 or more side-turns before the end (a starting cut for the stall study, not a definition).
- Lab results pull requests can't jam each other any more (F35). If one falls behind `main` with a conflict, the lab fixes it within the hour and it still merges itself.

**Under the hood**
- `sims/lab/measures.js`: a new `stall` measure collected on every run: first contact, first attack, last damage, quiet side-turns, braces in the last 5 turns, what each side has left at turn limit − 3 and at the end, and what decided a turn-limit game. `merge.js` writes `tables/stall.csv` (totals and averages) and the summary lines.
- `sims/lab/index.js`: `INDEX.md` and `index.csv` are rebuilt from the run folders (and `results/nightly.csv` for quiet nights) instead of edited, byte for byte the same as before. New workflow `results refresh` (hourly and on pushes to `main`) merges `main` into a stuck results pull request and rebuilds them.
- `sims/lab/record.js`: runs the Editor's copied match records (`data/human_records/`) through the same measures as lab games.
- New check `sims/lab/test_stall.js`; runs in `checks`. A "before" study (`stall-before`, 1,000 balanced games per format on v3.5, same seeds as v3.08.00's release) is the stall baseline for later builds.

**Flags closed:** F35. **Opened:** F36 (the summary's 5-side-turn stall cut catches every turn-limit game).

**The stall "before" (balanced Brain 5 mirrors, v3.5, 1,000 games per format):** in turn-limit games the last damage comes on turn 11.1 (5v5) and 12.7 (7v7), followed by 28 and 46 side-turns with no attack or pull; at turn limit − 3 each side has its holder and under one other unit. Full table in the brief's Report.
## v3.09.00 · Build 12 — Brief 015, rule set v3.6: the flag rulings (19 Nov 2026)
Rule set: **v3.6** (new, the new-game default) = v3.5 plus switches `flagBlocksLine`, `pullFullStrength`, `pullCountsForReload`, `spearOnArrival`. Game version **v3.09.00** (YY: a new rule set).

**What a player will notice**
- A flag hex (either side's, held or empty) blocks Volley and Reach when it sits straight between attacker and target. The button says "A flag blocks the line". A unit standing on a flag still shoots out from it, and a holder can still be shot from its goal zone.
- Ranged units pull at full Strength.
- A Heavy Ranged that pulls must reload next turn (it shows Reloading), and it can't pull while reloading.
- Set spear only hits a unit arriving next to it. Shifting along a spear you already touch is safe, and a unit takes set spear damage at most once a turn.
- v3.5 and every older rule set play exactly as before.

**Under the hood**
- `engine.js`: one line helper, `flagBetween`, for every line rule (later Javelin and Vault); spear arrival judged spear by spear, with a per-unit marker cleared each turn; pull Strength and pull Reload behind their switches.
- `bot.js`: under the v3.6 switches only, the brains' own estimates follow the new rules (a shot across a flag from where a unit stands is no threat, a reloading Heavy Ranged can't pull, Ranged pulls count at full Strength).
- `data.js`: preset v3.6. `app.js`: the four switches on the rule-set editor.
- New check `test_v36.js` (every rule above, each also as unchanged on v3.5, plus a double-knockout count on v3.6); runs in `checks`.
- Lab: a matchup can switch rules off for a sim-only copy (`switches_off`), and a new `flagrules` measure counts set spear hits, Ranged pulls and shots a flag blocks.

**Flags closed:** F8. **Opened:** F37 (a reading of 3.13: leaving a spear and coming back in one move is not arriving).

**Baseline (balanced, Brain 5 mirror, 1,000 games per format, same seeds on both rule sets)**

| | 5v5 v3.5 | 5v5 v3.6 | 7v7 v3.5 | 7v7 v3.6 |
|---|---|---|---|---|
| Holder KO | 3.6% | 3.7% | 4.3% | 4.4% |
| Pull KO | 26.7% | 26.3% | 38.3% | 38.3% |
| TKO | 13.3% | 13.3% | 12.6% | 12.5% |
| Tiebreak win | 54.1% | 54.4% | 41.1% | 41.1% |
| Draw | 2.3% | 2.3% | 3.7% | 3.7% |
| Ended on the turn limit | 56.4% | 56.7% | 44.8% | 44.8% |
| Games with a pull | 26.8% | 26.4% | 38.5% | 38.5% |
| Average turn | 19.20 | 19.23 | 22.84 | 22.84 |
| First mover's share of decisive | 38.5% | 38.6% | 46.7% | 46.9% |

Every gap is under 1 point: the four rules rarely come up in bot play (about 0.03 set spear hits, 0.01–0.02 Ranged pulls and 0.02–0.04 flag-blocked shots per game).

## v3.08.00 · Build 11 — Brief 010, rule set v3.5: a little variety in normal rolls (19 Nov 2026)
Rule set: **v3.5** (new, the new-game default) = v3.4 plus switch `diceVariety`. Game version **v3.08.00** (YY: a new rule set; brief 007 took v3.07.00 first).

**What a player will notice**
- New games start on rule set v3.5. Normal hits are no longer all the same: two dice totalling 4–5 deal 10% less, 9–10 deal 10% more, 6–8 as before. 2, 3, 11 and 12 are unchanged. The average hit is the same.
- The attack preview's outcome bar now shows up to 7 outcomes instead of 5 (it still merges outcomes that round to the same damage, so a small hit of 2 shows 5).
- Pulls use the same dice.
- v3.4 and every older rule set play exactly as before; saved v3.4 matches replay the same.

**Under the hood**
- `engine.js`: the v3.5 dice cases (7 instead of 5) and one multiplier function; both brains already average over the dice cases, so they play v3.5 with no brain change.
- `data.js`: preset v3.5. `app.js`: the "Dice variety" switch on the rule-set editor.
- New check `test_v35.js` (bands, chances, average, rounding, Dodge after the roll, pulls, the pooled flag, seeded bot games); runs in `checks`.
- Lab: the `play` measure also counts turns a brain ended on an error (`bot_errors`).

**Flags closed:** none. **Opened:** F33 (the first mover wins more decisive games on v3.5), F34 (±10% rounds away on hits of 1–2).

**Baseline (balanced, Brain 5 mirror, 1,000 games per format, same seeds on both rule sets)**

| | 5v5 v3.4 | 5v5 v3.5 | 7v7 v3.4 | 7v7 v3.5 |
|---|---|---|---|---|
| Holder KO | 4.8% | 4.2% | 3.2% | 4.3% |
| Pull KO | 28.1% | 27.5% | 40.0% | 40.8% |
| TKO | 14.5% | 12.1% | 13.6% | 11.6% |
| Tiebreak win | 51.1% | 54.6% | 39.8% | 38.3% |
| Draw | 1.5% | 1.6% | 3.4% | 5.0% |
| Ended on the turn limit | 52.6% | 56.2% | 43.2% | 43.3% |
| Games with a pull | 28.1% | 27.5% | 40.1% | 41.0% |
| Average turn | 18.78 | 19.13 | 22.47 | 22.54 |
| First mover's share of decisive | 30.0% | 37.7% | 42.6% | 52.4% |

All gaps except the first mover's share are under 8 points (noise, F23).

## v3.07.00 · Build 10 — Brief 007, Brain 6: Brain 5 tuned, the clock, Evade steps (19 Nov 2026)
Rule set: none changed (v3.4 stays the newest). New brain **Brain 6**; Brain 5 stays the default. Game version **v3.07.00** (YY: a new brain; brief 009 took v3.06.00 first).

**What a player will notice**
- A new opponent in the list, **Brain 6 (knows the clock)**: Brain 5 that values winning the tiebreak as the turn limit nears. On the last turns the side behind goes for the enemy holder when it can, and the side ahead stops throwing units away.
- Brain 5 is still the default: Brain 6 ties it (50.1% of 4,000 games) and didn't beat it in three of the four formats, the bar for becoming the default.
- Brain 6's new settings are on the Opponent screen: "Clock weight", "Turns of clock pressure", and "Keep an Evade step" (off by default, F31).
- The game version shows on Home and in saved matches with the build number ("v3.07.00 · Build 10"). Matches saved before Build 7 still show "Build 6".

**Under the hood**
- `bot.js`: Brain 6's clock term (the tiebreak's likely outcome, from each side's chance to change it from the goal zone on its remaining turns) and the "Keep an Evade step" cost; Brain 5 and every older brain play exactly as before.
- `version.js`: the game version beside the build, with the line and "started on" helpers; the version check also requires the game version to change.
- Weights tuned on the lab, in two stages: a screen of every setting at 0, half and double (33,600 games), then the promising ones at 1,000 games per format against Brain 5 and in mirrors (60,000 games). Results in `results/`.
- Lab fixes found while running it: a pull request's later push no longer replays its job orders; night checks on a pull request no longer start a lab run on `main`; big runs get a one-line answer.

**Flags closed:** F25 (clock), F28, F29. **Opened:** F31 (Keep an Evade step on or off), F32 (the side behind has nothing left to push with). **Updated:** F10, F11, F12, F22, F24.

**Stall re-check (balanced, Brain 6 mirrors vs Brain 5 mirrors, 1,000 games per format, same lab run)**

| | Brain 6 5v5 | Brain 5 5v5 | Brain 6 7v7 | Brain 5 7v7 |
|---|---|---|---|---|
| Holder KO | 4.2% | 3.4% | 3.1% | 4.4% |
| Pull KO | 28.0% | 29.1% | 43.5% | 39.6% |
| TKO | 12.2% | 12.3% | 14.0% | 13.9% |
| Tiebreak win | 55.3% | 53.0% | 38.0% | 39.2% |
| Draw | 0.3% | 2.2% | 1.4% | 2.9% |
| Ended on the turn limit | 55.6% | 55.2% | 39.4% | 42.1% |
| Games with a pull | 28.0% | 29.2% | 43.6% | 39.6% |
| Average turn | 19.16 | 19.08 | 21.62 | 22.29 |
| First mover's share of decisive games | 33% | 30% | 45% | 44% |

## v3.06.00 · Build 9 — Brief 009, UI v2: attack preview, unit card, top bar and Options menu (19 Nov 2026)
Rule set: none changed (v3.4 stays the newest). No brain changed. UI v1 → **v2**. Game version **v3.06.00** (YY: new screens).

**What a player will notice**
- **Attack preview.** Picking a target opens a new sheet: both units face off (North always on the left), with only the numbers this attack changes (Strength, Support, Evade; Armor, Brace, Dodge, Parry). A number that changes shows the old one struck through, then the new one, red when it hurts you (a Heavy Ranged next to an enemy: 9 → 4.5). Below, the outcome bar: one slot per dice outcome with its chance and damage, kills in red, equal neighbours merged.
- **The key.** Pull the grab handle up (or tap it) for "In this attack": one line per thing in play, what it means and why it applies here (Support names the helpers, Evade says how far, Parry says what you take). Hidden by default; the first two previews say "Pull up for the key".
- **Attack and Cancel** take over the action panel while the preview is open; Attack shows the Stamina it spends.
- **Top bar.** "FLAGFALL: Arena" with an Options button; the scoreboard shows Player or Computer icons by the side names and the turn counter on its own.
- **Options menu** replaces the old match menu: format, sides, rule set, bot, seed and version at the top; Match log and record, Rules and unit data, Home, and Surrender (in red, only on a human side's live turn). Close with ✕, the dim, or Escape.
- **Unit card.** The ⓘ on the unit bar opens a full card: status chips (Reloading, Braced, Braced last turn, Holding the flag), Str / Range (or Reach) / Move, and the unit's abilities under Trait, Class and Unit, worded for the rule set in play. The swap buttons are gone from the card (dragging onto a friend still swaps).
- **Lineup.** Tap a unit's token or name for the same card, with HP, Str, Range/Reach, Move and Stamina, and a pinned "In your lineup" bar with a live stepper.
- **Action buttons.** Attack while reloading shows a red dot; Brace shows blue when braced and a blue ring the turn after; the Reach button only appears for Anti-Cavalry units.
- **Desktop.** The preview and the unit card sit in the right-hand column instead of over the field.
- Units are counted in **unit cap (UC)** everywhere; a new check fails if the board could show the old word.

**Under the hood**
- New `board/ui.js`: the preview's and the card's wording and logic, with no drawing, so it can be tested in Node.
- `engine.js`: read-only fields for the preview only (the attack's steps as numbers: Strength before and after Half Strength, Support and helpers, Armor and Pierce, Dodge; Stamina left in the Evade preview; "braced last turn" and "holding the flag" in a unit's status). No rule changed; every rule set and brain hashes the same as before (Report).
- New check `tests/test_ui.js` (in the `checks` workflow).

**Flags closed:** none. **Opened:** F30.

## v3.05.02 · Build 8 — Brief 008, the lab: heavy runs on GitHub, organised results, watch any game by seed (18 Nov 2026)
Rule set: none changed (v3.4 stays the newest). No brain changed. Game version **v3.05.02** (ZZ: nothing about how the game plays changes; brief 013 took v3.05.01 first).

**What a player will notice**
- A link can open any simulated game on the board, set up and playing: `…/Flagfall/?watch=<seed>&rules=…&n=…&s=…`. Every simulated game now has one. If the board doesn't have that game's brain or rule set, it says so instead of playing a different game; if the version differs, it warns first.
- A watched game never replaces your own match in progress, and isn't saved to the Matches list.
- Matches you set up yourself with a seed play exactly as before.

**Under the hood**
- `board/watch.js`: how the board sets up and plays a Computer vs Computer match from its seed (lineups, coin toss, deployment, the bot's steps), shared by the board and the simulators. The board's lineups moved there unchanged (checked against the old ones for every rule set, format, mix and three brains).
- The lab: `.github/workflows/lab.yml` plays job orders from `studies/queue/` on up to 20 GitHub machines (every night after the night checks, on demand, or in a pull request), and `sims/lab/` writes one run folder per order in `results/` (`SUMMARY.md`, `run.json`, `games.csv` with a replay link per game, `tables/`) plus `results/INDEX.md` and `results/index.csv`. Results reach `main` through a pull request that may only change `results/` and `studies/` and merges itself once the checks pass.
- Release runs: a pull request that changes the game version gets the baseline table at 1,000 games per format (default brain mirror, newest rule set), every check and the regression hashes, posted as a comment, and filed after the merge.
- The night checks file their result in `results/` too ("no change, passed" when `main` hasn't changed).
- Tidy: simulators moved from `board/tests/` and `data/sim_study10/` to `sims/`; the old studies moved from `data/sim_study6–10` to `results/pre-v3.05.00/` (with `git mv`; its README maps old paths to new).
- New checks: `test_watch.js`, `sims/lab/self_test.js`, and `sims/lab/board_check.js` (10 simulated games and the same games on the board play identical moves; its own job in `checks`).

**Flags closed:** none. **Opened:** F28 (results reaching `main` need two repository settings), F29 (starting a lab run from a Claude session).

## v3.05.01 · Build 7 — Brief 013, Stamina per unit, with stacking modifiers (18 Nov 2026)
Rule set: none changed (v3.4 stays the newest). Nothing plays differently: the engine is reshaped so Cavalry (Stamina 4) and Pursued can be built.

**What a player will notice**
- Nothing in play. A braced unit still starts its next turn on 2, a braced Light Ranged on 3, and the unit info shows the same.
- Home shows the game version beside the build number ("v3.05.01 · Build 7").
- Rules screen, v3.4: "Stamina after bracing 2" is now **"Brace tiredness 1"** (Stamina bracing costs next turn). New row: **"Lowest starting Stamina 1"**. Older rule sets keep "Stamina after bracing".

**Under the hood**
- Each unit card may carry its own Stamina; cards without one use the rule set's (all current cards: 3).
- Next-turn Stamina is the card's base plus a list of modifiers, each with a source (the unit itself or an enemy) and an effect. Different effects stack, the same effect counts once per turn, and no unit starts below the floor (`staminaFloor`, 1). Today's modifiers: brace tiredness (−1) and Second Wind (cancels the unit's own brace tiredness only).
- The turn start, the unit info, the Stamina pips and the brains all read one engine function (`nextStamina`).
- New test `test_stamina.js` (in the `checks` workflow): Brace, Second Wind, base Stamina per card, stacking, the floor, set spear, tackle at hex cost, refused attacks and braces, moves always paid in full, and the floor check on every card of every preset.
- `regress_engine.js … all`: hashes every preset (the newest too) against every brain.

**Flags closed:** none. **Opened:** F27.

## Build 6 — Brief 006, Brain 5: a bot that plans its turn (18 Nov 2026)
Rule set: none changed (v3.4 stays the newest). New opponent **Brain 5**, now the default.

**What a player will notice**
- The default opponent is Brain 5. It plans its whole turn before it moves, never walks a unit up for an attack it can't pay for, and braces only when enemies can actually reach it.
- Its Light units step away after a hit when that's safer (about 8 or 9 times out of 10 when a safer hex exists), and stand with more open hexes around them (Dodge when attacked about 15–17%, up from 8–12%).
- Brain 5 vs Brain 5 games rarely end in a draw (2–5%), and flag pulls are now the usual way to win. About half still go to the turn limit, but the tiebreak decides almost all of them.
- On the setup screen the opponent picker is labelled "Brain" (it said "Kit"). Saved matches against Kit A–D still load, and those brains play exactly as before.
- The Opponent screen shows Brain 5's settings in plain words (how much it fears damage, values next turn's Stamina, the flag, and so on).

**Under the hood**
- `bot.js`: Brain 5's planner (`planTurn5`) and its one score (`value5`: what it gains, what the enemy can realistically do back next turn, and how it's placed for next turn). It plans again after every roll.
- `brain.js`: Brain 5 and its 11 settings. `app.js`: the default opponent and the Opponent screen.
- `tests/baseline.js`: an all-Light lineup and the diagnosis counters. New test `test_brain5.js`: three positions plus legal play.
- Study data in `data/sim_study10/`.

**Flags closed:** none. **Updated:** F10, F11, F12, F22. **Opened:** F24, F25, F26.

**Stall re-check (balanced lineups, v3.4; Kit D 400 games per format, Brain 5 1,000)**

| | Kit D 7v7 | Brain 5 7v7 | Kit D 5v5 | Brain 5 5v5 |
|---|---|---|---|---|
| Holder KO | 53.5% | 2.8% | 23.8% | 4.9% |
| Pull KO | 0.2% | 38.9% | 0% | 25.2% |
| TKO | 7.2% | 13.3% | 1.2% | 14.6% |
| Tiebreak win | 36.5% | 40.4% | 13.2% | 52.9% |
| Draw | 2.5% | 4.6% | 61.8% | 2.4% |
| Ended on the turn limit | 39.0% | 45.0% | 75.0% | 55.3% |
| Games with a pull | 0.2% | 39.0% | 0% | 25.2% |
| Average turn | 22.4 | 22.9 | 22.5 | 19.1 |

## Build 5 — Brief 005, the bot cracks the fort; 7v7 gets 35 turns (18 Nov 2026)
Rule set: **v3.4** (new; the new-game default): v3.3 with 35 turns at 7v7 (25 at 5v5). New opponent **Kit D**, now the default.

**What a player will notice**
- The default opponent is Kit D. It plans its whole turn: it gangs up on one of your units it can remove, cracks a held flag with two attackers (the least valuable one takes the parry), and goes for your flag when you're down to your holder.
- 7v7 games last up to 35 turns. The Settings screen shows the limit for the chosen format, and the top bar counts to it.
- The Evade preview never promises a step that won't exist. If tackle or anything else stops it, it says why.
- A greyed-out button explains itself when tapped (for example "Needs 1 Command, 0.5 left").
- Units are counted in unit cap (UC) on screen; the word "beings" is gone.

**Under the hood**
- Kit D's turn planner (`bot.js` planAction), with four switches. "Pick off the weak" is off because it made Kit D worse in testing.
- Engine: per-format turn limit (switch `turnLimitByFormat`), and plain-language reasons for blocked moves and actions (`whyNoMove`, `blockReasons`, an exact Evade preview).
- New tests: `test_v34.js`, `test_reasons.js`, `test_kitd.js`.

**Flags closed:** none. **Updated:** F10, F11, F12 (the stalls are not the bot's fault alone, and the longer clock didn't help). **Opened:** F23 (sampling noise).

**Baseline (balanced lineups, 400 games each)**

| | v3.2 Kit B 7v7 | v3.3 Kit D 7v7 | v3.4 Kit D 7v7 | v3.2 Kit B 5v5 | v3.3 Kit D 5v5 | v3.4 Kit D 5v5 |
|---|---|---|---|---|---|---|
| Holder KO | 61.0% | 55.0% | 53.5% | 24.0% | 31.2% | 23.8% |
| Pull KO | 0.5% | 1.0% | 0.2% | 0% | 0% | 0% |
| TKO | 0% | 7.5% | 7.2% | 0% | 1.2% | 1.2% |
| Tiebreak win | 27.2% | 32.8% | 36.5% | 8.0% | 14.2% | 13.2% |
| Draw | 11.2% | 3.8% | 2.5% | 68.0% | 53.2% | 61.8% |
| Ended on the turn limit | 38.5% | 36.5% | 39.0% | 76.0% | 67.5% | 75.0% |
| Games with a pull | 1.0% | 1.5% | 0.2% | 0.2% | 0% | 0% |
| Average turn | 19.3 | 17.5 | 22.4 | 22.9 | 21.7 | 22.5 |

## Build 4 — Brief 004, v3.3: Evade and tackle at hex cost (18 Nov 2026)
Rule set: **v3.3** (new; the new-game default).

**What a player will notice**
- After a Light unit hits an adjacent enemy without killing it, it can keep moving, but only away from that enemy, with whatever movement, Stamina and Command it has left. The attack preview says "Evade after: up to N hexes".
- After a kill, or after a Reach attack or a shot from range, there's no Evade. Heavy units never evade.
- Breaking contact with an enemy Melee unit costs the leaving unit its own hex cost (Light 0.5, Heavy 1) and one hex of its movement.
- Picking another unit, or End unit, gives up a pending Evade.

**Under the hood**
- Three switches (`evade`, `tackleHexCost`, `tackleUsesCap`) and an `evade` flag on the three Light cards.
- The bot decides an Evade before moving other units. New `test_v33.js` (58 checks).

**Flags closed:** F21 (ruled: the display stays). **Opened:** F22 (Evade doesn't reduce Light losses in bot games).

**Baseline (Kit B vs Kit B, balanced lineups, 400 games each)**

| | v3.2 7v7 | v3.3 7v7 | v3.2 5v5 | v3.3 5v5 |
|---|---|---|---|---|
| Holder KO | 61.0% | 59.5% | 24.0% | 27.5% |
| Pull KO | 0.5% | 0.5% | 0% | 0% |
| TKO | 0% | 0% | 0% | 0% |
| Tiebreak win | 27.2% | 30.5% | 8.0% | 6.5% |
| Draw | 11.2% | 9.5% | 68.0% | 66.0% |
| Ended on the turn limit | 38.5% | 40.0% | 76.0% | 72.5% |
| Pulls | 6 | 4 | 1 | 0 |
| Light units removed per game | 3.76 | 3.85 | 0.67 | 0.68 |

All differences are within chance at this sample size.

## Build 3 — Brief 003, version line and play links (18 Nov 2026)
Rule set: none changed (v3.2 stays the newest).

**What a player will notice**
- Home says which build and rules you're on: "Playtest board · Build 3 · Rules v3.2". A preview copy of a pull request also says "Preview of PR #N".
- The in-match menu shows the build after the rule set. If a match was started on an earlier build, it says so ("Build 4 (started on Build 3)").
- Every new match remembers the build it was started on. The Matches screen shows it under the rule set. Matches saved before Build 3 show none.
- Each finished match has a Copy button that copies its record for Claude. It works for matches finished from Build 3 on; older matches saved only on this device kept no moves, so there's nothing to copy, and the button says so.
- Every pull request gets a "Play this build" link, and `main` is playable at https://productofdefiance.github.io/Flagfall/ once GitHub Pages is switched on.

**Under the hood**
- `board/version.js` is the only place the build number is kept. `checks` fails a pull request that changes `board/` without raising it.
- `checks` is split into parallel quick jobs (a few minutes). The full 400 + 400 double-knockout count moved to a nightly run (`night-checks`), which can also be started by hand or by the `full checks` label on a pull request. A failing night run opens a "Night checks failed" issue.
- New `play-links` workflow publishes `main` and every open pull request to the `gh-pages` branch.

**Flags closed:** none. **Opened:** F21 (a holder on its last half point shows HP 0).

## Build 2 — Brief 002, v3.2: order of operations (17 Nov 2026)

**What a player will notice**
- New games start on rule set **v3.2**. Older rule sets are still in the list and play exactly as before.
- A braced Heavy Melee that dies to a hit no longer strikes back (no parry).
- A braced Heavy Melee parries only the first adjacent attack against it each enemy turn. Ranged shots and Reach attacks never use the parry up. The attack preview says when a parry is already used, and when it only happens if the target survives.
- If one action ever finishes both sides, the match goes to the turn-limit tiebreaks (more pull damage, then fewer beings lost, then a draw) instead of to the side that acted. In 800 bot games this never happened.

**Under the hood**
- Three new rule switches: `parryNeedsSurvivor`, `parryFirstOnly`, `doubleKoToTiebreak`.
- New tests: `test_v32.js` (the new rules, the rules they touch, and an 800-game double-knockout count) and `test_invariants.js` (impossible-state check on the newest rule set). Both run on every pull request.
- The replay regression hashes now cover v3.1. They leave out only the newest rule set.

**Flags closed:** F3, F4, F5, F17, F18, F19 (raised and answered during this build), F20 (accepted as built).

**Baseline (Kit B vs Kit B, balanced lineups, 400 games each)**

| | v3.1 7v7 | v3.2 7v7 | v3.1 5v5 | v3.2 5v5 |
|---|---|---|---|---|
| Holder KO | 61.8% | 61.0% | 24.8% | 24.0% |
| Pull KO | 0.2% | 0.5% | 0% | 0% |
| TKO | 0.2% | 0% | 0% | 0% |
| Tiebreak win | 28.8% | 27.2% | 7.5% | 8.0% |
| Draw | 9.0% | 11.2% | 67.8% | 68.0% |
| Ended on the turn limit | 37.8% | 38.5% | 75.2% | 76.0% |
| Pulls | 3 | 6 | 0 | 1 |
| Parries per game | 0.12 | 0.07 | 0.11 | 0.09 |

The differences other than parries are within chance at this sample size (likely, not isolated).

## Build 1 — Brief 001, automatic checks (17 Nov 2026)
Every pull request runs the board's checks automatically (the `checks` tick on GitHub); `main` only accepts changes through a pull request with `checks` passing. Closed F9.
