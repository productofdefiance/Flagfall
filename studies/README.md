# Job orders

`queue/` holds job orders waiting for the lab; `done/` holds the ones it has played (moved there by the lab, next to their run folder in `results/`). The format is in `results/README.md`.

`held/` holds job orders written ahead of their night (Brief 067). Nothing plays them there: moving one into `queue/` and pushing starts it.
