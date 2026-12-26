# Match moments (Briefs 065 to 065-4)

Finds the moments in a match that may deserve a look. The scripts find facts; whoever runs them judges. A flagged moment isn't always a mistake.

**Human match records are private.** Keep them outside this repository; every command takes any path, and nothing is written unless you name a file.

## One match, or a folder of them
```
node sims/moments/report.js <record.json> [--note "what the player was trying"] [--deep 5S,7S [--games 40]] [--json <file>] [--compact <file>] [--all]
node sims/moments/report.js <folder>
```
A record is what the board's Matches screen copies. The report prints the replay check, the squads, the scorecard, the trades, the story, the moments (each with its address) and the counts per side. `--deep` plays the match on from the start of the side-turns you name, bots on both sides: read the direction, not the odds. `--compact` writes a small copy that replays the same. A folder gives one row per match and totals per check.

Two counts stand apart from the moments. **Left out of `wounded_reach`:** units that attacked, fired, warmed up or braced and had no safe hex left; `--all` lists them. **Lost to a warm special, not flagged:** units a warm special removed next turn though `warm_reach` said nothing, usually because something else hit them first. That is hindsight, so it never counts as a moment and is never in the exam.

## The scorecard
One table a side, the winner's first (`scorecard.js`; made-up example):

| Unit | Turn lost | By | Damage taken | Damage dealt (kills) |
|---|---|---|---|---|
| LC | 3 | LA2 | 18/18 | 24 (1)* |
| HM ⚑ | – | – | 6/20 + flag 3 | 33 (3) |
| **Total** | **1 lost** | | **24 + flag 10** | **57 (4)** |

- **Order:** as the units fell, also within one turn; then those never lost (two dashes), most damage taken first.
- **Damage taken:** HP lost over starting HP, plus what the flag lost while that unit held it. The total's flag figure is all the flag lost, so it can be more than the rows show: a pull on a flag nobody holds is in no unit's row.
- **Damage dealt (kills):** attacks, specials, pulls and answers in the enemy's turn, on units and flag. Overkill isn't counted. A star: it fired its special.
- **⚑:** the unit on its own flag at the end of the most side-turns, both sides' turns counted (a tie: the later one), or the designated Flagkeeper.
- One side's damage taken plus flag damage always equals the other side's damage dealt. Numbers are exact and shown to the nearest half.

In `--json`, `scorecard` has `order` and, per side, `rows` and `total`: HP and `flag` apart, `turns_held`, and `special` as `fired`, `warmed only`, `unused` or `none`. `total.unattributed` is damage the engine dealt that belongs to no unit; none has been found.

## The trades
One table a match, under the scorecard (`trades.js`; made-up example):

| You lost | HP | Turn | HP | Bot lost |
|---:|---:|:---:|:---|:---|
| | 5.5 | 2 | 16 | **LM** |
| **LC2** | 18 | 2–3 | 4 | **LM2, LA** |
| **1 unit** | **23.5** | **Total** | **20** | **3 units** |

A trade is one unit over two turns: what it deals by its own actions on its side's turn (pulls included), and what it takes in the enemy's next turn. Both must be above 0, and those hits must remove at least one unit. Trades that share a hit are one row, so each hit counts once.

- The human is on the left. With two bots or two humans, South is.
- HP is what that side lost in that row, overkill not counted; damage to its flag is added as `9 + flag 3`.
- Units lost outside a trade are named under the table. With the Total row they make up every unit lost.
- **Can't see:** a loss two or more turns later, a teammate hit instead, a turn never answered. The table says what happened, never whether it was worth it.

In `--json`, `trades` has the rows (turns, each side's HP, flag and units lost, and the trades joined in it), `total` and `outside`, numbers exact.

## The exam
```
node sims/moments/exam.js --bank sims/moments/bank --brain brain17 [--against brain17:model.unit=9]
node sims/moments/bank.js --out <folder>      (rebuilds the public bank from its seeds, about 3 minutes)
```
The brain plays each saved side-turn from its start on 5 fixed dice seeds. It reports and never gates. Each cell is passed / failed / traded / not reached. **Traded** is for `warm_reach` alone: the unit was flagged, but it dealt damage that turn. Whether the enemy's reply would have made it a full trade isn't known, because the exam stops at the turn's end.

## An address
`<match>@<step>`: the match's `actionsHash`, and how many actions had been applied (0 = before deployment).

## What each check flags, and what it can't see
| Check | Flags | Can't see |
| --- | --- | --- |
| `missed_kill` | One unit could have removed an enemy (90% or more) and the enemy lived. Marked `swap` if that unit removed someone else, `holder` if it was holding its flag; plain ones are listed first | Kills needing two attackers, two moves, a swap first or a Charge after a move; hits a Breakaway takes on its way. It names one attacker: another unmarked one may have had the same chance |
| `warm_reach` | The enemy specials already warm could together remove the unit next turn: each one's best damage by the engine, added up, against its HP. Says if the unit could have left | Whether they can all be fired: two may count the same hex, or more Command than the side has. Normal attacks on top. A hex an enemy unit would first have to clear. What the unit got for being there |
| `wounded_reach` | One enemy could remove the unit on an average roll, and it could have been safe at no cost: a safe hex was still open at the turn's end, or it only moved (or did nothing). Never the holder | Danger from two enemies together; whether the Command for the safe move was better spent elsewhere |
| `idle` | Three or more side-turns of nothing with 3 or more Command unused | Why: waiting can be right |
| `luck` | A removal at 10% or less that landed, or at 90% or more that failed | Decisions. It is about dice, so the exam can't use it |
| `lone_holder` | The last unit left its flag, or held it unbraced when it could have braced | Whether the match was already lost |

## Adding a check
Put one file in `checks/`; it is picked up by itself. It exports `id`, `version`, `about` and `find(ctx)`, which returns moments (copy the shape of `idle.js`), and `arose(ctx, turn, subject)` if the exam may use it. Two extras: a moment marked `aside` (returned only when `ctx.all` is set) and `hindsight(ctx, found)`; both are counted apart. Thresholds are named numbers at the top. Raise `version` whenever its meaning changes. Add a position where it fires and a near miss to `test_checks.js`.

## What can plug in later
`core.js` has no screen code and loads in a page after the board's own files (`GGMoments`). A replay walks `open(match, step)` from 0 to the end. A puzzle is an address plus `playOn(match, step, …)`; start bots from `turnStart`, because a brain opened mid-turn plans again and plays differently (`playOn` labels it `midTurn`).
