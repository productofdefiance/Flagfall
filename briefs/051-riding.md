# Brief 051 — Riding

| | |
|---|---|
| Game version | YY (a new default brain, if it passes the rule for the default below; ZZ if it ships as a non-default brain) |
| Chat name | FF Build 051 Riding |
| Lane | Bot (with Lab) |
| Rule set | none. Measured on the newest preset on `main` when the build starts (v3.14 if brief 050 is locked, else v3.13) |
| Date | 15 Dec 2026 |
| Goal | Teach the bot to ride: its Cavalry knowledge should be worth real games against the same brain playing riders like foot, without changing any rule or unit number |
| Branch | Any branch your session may push to, started from `brief/051-riding` |
| Flags | F043-3 (F012-7, closed 6 Dec "to the first Cavalry coaching brief", is the same problem) |
| Waits on | 050 |
| Order | After brief 050's verdict (both change the default brain; one brain change at a time). If 050 closes unmerged, a design chat changes Waits on to `none` |

## Context
The bot's Cavalry knowledge is worth little: taught against untaught (`cav.taught` 0, riders played like foot) is 53.5% of decisive games at 9v9 and 50.7% at 13v13 (brief 043). The format lab's lineup screen (docs pull request #143, `results/v4.02.00+pr143/`) shows the more Cavalry a squad has, the worse it does: all foot beats one rider 82% (9v9) and 73% (13v13), and Cavalry only loses to every type. Measurement 3 (F012-4: the default squad against the same squad with HC → HM + LM and LC → LR + LA) gives the riders' side 5.0% (9v9) and 13.0% (13v13). The Editor's rule is bot before rules: no unit number moves until the bot rides well. This build is that step, and the 9v9 and 13v13 opening grid (move-order tuning) runs on its brain.

The evidence of what goes wrong, beyond the lab: the Editor's 13v13 games against Brain 11 and 12 (Dev Handover, Bot and evidence, Games 1 to 9 and the Bot behaviour queue items 2, 7 and 11): the Light Cavalry rides in alone on turn 2 and is dead by turn 3 (four of four games); it warms Breakaway six times over seven turns against a braced Heavy line and never fires; a Heavy Cavalry braces turn after turn. In the Editor's hands, three Light Cavalry fired Breakaway from behind cover for 47 damage and set up five kills (Game 1).

Game Laws: 6.12 (Pursuit), 6.11 (Trample), 6.16 and 6.17 (Charge, Breakaway), 1.12 (contact along a route), 3.13 (set spear).

## Scope
In: four brain settings (below), a new brain built from the winners, the screens and confirms that choose them, and the readings named in Report back. Brain settings only: no engine change.

Out: any rule or unit number (Pursuit's damage, Cavalry UC, Anti-Cavalry against Cavalry Armor); the Pursuit probe as a rule; Cavalry at 5v5 or 7v7; the first mover's tempo (`approach.tempoFirst`, the opening grid's job, after this build); `approach.respect` at 9v9 and 13v13 (Bot behaviour queue item 3, its own screen); late fort defence (F043-2, re-checked after 2.7 first); any screen.

## What to build
Base: the default brain on `main` when the build starts (Brain 14 if 050 is locked, else Brain 13). Each new setting sits on the base at a value that plays exactly as the base. Every setting is read only when the side has a mounted unit, so **5v5 and 7v7 games are identical, game for game**, to the base's.

1. **`cav.warmFromRide`** (F043-3; replaces the cliff of `cav.warmRide`, which stays, at 0). Today a warm-up is valued at a flat guess (`chargeGuess`, `breakGuess`). With this setting at w, the value is (1 − w) × guess + w × the best ride next turn, in the guess's units. "Best ride next turn": the ride planner (`cav.rides`) run once from the rider's own hex and its `cav.rideHexes` best move hexes, against the enemy as it stands now. At 0 it plays as the base; at 1 a rider with no ride next turn values its warm-up at nothing. A warm special held as cover is not waste (the Editor, 12 Dec): lapses are a reading here, never the goal alone.
2. **`cav.pursuitSetup`** (the missing setting from 043's review: the taught bot gets a Pursuit in about 1 game in 200). A Light Cavalry that ends its move braced, with Pursuit ready, gains `pursuitSetup` × (Pursuit's damage plus the Pursued Stamina loss) for each enemy next to it that has an open hex not next to the rider (it can step away, so it must choose: take the Pursuit or stay). Value the Stamina loss with whatever the model already uses for Stamina; if it uses nothing, raise an ASK and screen the damage part alone. Sits beside `cav.pursuitBrace`, which is unchanged. Base value 0.
3. **`cav.riderCaution`** (queue item 2: the lone ride on turn 2). The risk a rider takes where it ends its turn is multiplied by this (base 1 = as now), the way Light caution (×2.5) worked for foot. A ride that kills, or ends next to a friend, is scored as now.
4. **Charge lines** (the Roadmap's riding job: Charge lines, Vault, set spears, Pursuit): no new setting unless the screens show one is missing. Read `charge_mult`, `spear_riders` and `speared` for every value screened, and say in the Report whether the brain rides into set spears or takes short Charges it could have lined up.

**New brain:** a copy of the base with the winners, id `brain15` (next free number if 050 did not ship Brain 14), name "Brain 15 (Riding)". One value per setting for every format; a format split bigger than about 4 points on 1,000 games is an ASK with numbers.

## Rules it touches
None changed. Test positions where the bot reads: Charge and Breakaway warm-up and firing (6.16, 6.17), Pursuit and the Pursued status (6.12), set spear against a rider (3.13), Trample (6.11), contact along a route (1.12), the work cap (brief 033).

## Bot minimum
This build is the bot. Proof: the screens and confirms below, with the readings in Report back.

## Primer
None: no rule, unit or action changes; lessons read numbers from the rule set.

## Measurement
**Stage A, screens** (daytime, 200 games a side, 9v9 and 13v13, default squads; each setting alone on the base): `warmFromRide` 0, 0.25, 0.5, 0.75, 1; `pursuitSetup` 0, 0.5, 1, 2; `riderCaution` 1, 1.5, 2.5. Each against the base head to head, and on the bar (the setting's side taught against the same brain untaught, on the bar's deals, as in 043).

**Stage B, confirm** (overnight, 1,000 games a side): the new brain against the base head to head at 9v9 and 13v13; the bar at both; Measurement 3 at both; the lineup screen of #143 played by the new brain (all foot against one rider, the default and Cavalry only); one 5v5 and one 7v7 check of 200 games each showing every game identical to the base's.

**Rule for the default:** the new brain becomes the default only if it loses to the base beyond 2 SE in no format, 5v5 and 7v7 are identical, the slowest side-turn stays under 10 s, and it improves at least one of: the 9v9 bar, the 13v13 bar, Measurement 3 (more than 4 points). Anything mixed is an ASK with the numbers, not a call Code makes.

## Must not change
Every preset plays and replays identically (no engine change). Every older brain plays exactly as before. The work cap (10,000 positions a side-turn) stays; the Report shows the median didn't grow by more than 10%.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes unchanged.
- A test per setting: at its base value the brain's choice equals the base's on a fixed position; at a non-base value it changes the choice in the position built for it (a rider with no ride next turn; an LC beside an enemy that can step away; a rider alone in reach of three enemies).
- The 5v5 and 7v7 identity check.

## The Editor's hands-on check
Play one 9v9 or 13v13 game against the new brain with a squad that has riders (the play link). Watch its Light Cavalry on turns 2 to 4: does it still ride in alone and die, and does it fire Breakaway or circle?

## Report back
- Stage A tables per setting (head to head, bar, rider warm-ups warmed / fired / lapsed per game for Charge and Breakaway, Pursuits per game, `charge_mult`, riders speared), the value chosen and why, one line each.
- Stage B: head to head, the bars, Measurement 3, the lineup screen next to #143's, the identity check, bot speed (median and slowest side-turn), and whether the rule for the default holds.
- Bot behaviour queue items 2, 7 and 11: seen less, the same, or more (riders dead by their side's turn 3; Breakaway warm-ups in a row with no firing; Heavy Cavalry braces in a row).
- Settings review: no effect found; missing settings (with evidence).

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
