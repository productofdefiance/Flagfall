# Match moments (Brief 065)

Finds the moments in a match that may deserve a look. The scripts find facts; whoever runs them judges. A flagged moment isn't always a mistake.

**Human match records are private.** Keep them outside this repository; every command takes any path, and nothing is written unless you name a file.

## One match, or a folder of them
```
node sims/moments/report.js <record.json> [--note "what the player was trying"] [--deep 5S,7S [--games 40]] [--json <file>] [--compact <file>]
node sims/moments/report.js <folder>
```
A record is what the board's Matches screen copies. The report prints the replay check, the squads, the story, the moments (each with its address) and the counts per side. `--deep` plays the match on from the start of the side-turns you name, bots on both sides: read the direction, not the odds. `--compact` writes a small copy that replays the same. A folder gives one row per match and totals per check.

## The exam
```
node sims/moments/exam.js --bank sims/moments/bank --brain brain17 [--against brain17:model.unit=9]
node sims/moments/bank.js --out <folder>      (rebuilds the public bank from its seeds, about 3 minutes)
```
The brain plays each saved side-turn from its start on 5 fixed dice seeds. It reports and never gates.

## An address
`<match>@<step>`: the match's `actionsHash`, and how many actions had been applied (0 = before deployment).

## What each check can't see
| Check | Can't see |
| --- | --- |
| `missed_kill` | Kills needing two attackers, two moves, a swap first or a Charge after a move; hits a Breakaway takes on its way. Whether the unit had something better to do: a holder guarding its flag, or a unit that removed someone else |
| `warm_reach` | Whether the unit had anywhere else to go, or whether the special would hurt it much. The noisiest check |
| `wounded_reach` | Danger from two enemies together; what the unit would give up by leaving (a flag, its attack). "still open" in the text means it could have gone without giving anything up |
| `idle` | Why: waiting can be right |
| `luck` | Decisions. It is about dice, so the exam can't use it |
| `lone_holder` | Whether the match was already lost |

## Adding a check
Put one file in `checks/`; it is picked up by itself. It exports `id`, `version`, `about` and `find(ctx)`, which returns moments (copy the shape of `idle.js`), and `arose(ctx, turn, subject)` if the exam may use it. Thresholds are named numbers at the top. Raise `version` whenever its meaning changes. Add a position where it fires and a near miss to `test_checks.js`.

## What can plug in later
`core.js` has no screen code and loads in a page after the board's own files (`GGMoments`). A replay walks `open(match, step)` from 0 to the end. A puzzle is an address plus `playOn(match, step, …)`; start bots from `turnStart`, because a brain opened mid-turn plans again and plays differently (`playOn` labels it `midTurn`).
