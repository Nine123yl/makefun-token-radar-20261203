# makefun-token-radar-20261203

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Nine123yl/makefun-token-radar-20261203/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Nine123yl/makefun-token-radar-20261203/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar ranks 197 pre-token protocols by an implied launch value calibrated from the snapshot's own live-token market-cap/TVL multiples, with a concrete farm plan for each one. The dashboard is a sortable, filterable board with a per-protocol detail view, the model's own arithmetic shown beside every row, and the live-token protocols kept apart with their market caps.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=token-radar-01-kit/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) reads `/input/snapshot.json`, writes `board.json`, the dashboard's `data.js`, and copies `dashboard/` and `screenshots/` to the output directory, then writes `dossier.json`. The run is deterministic: two runs write the same bytes.

## The model (radar-2)

```
implied = round(tvl_usd x category_multiple
              x (1 + clamp(change_7d, -80, 200) / 100 x 0.9)
              x (0.65 + 0.35 x (1 - exp(-age_days / 548)))
              x (1 + 0.03 x min(chains - 1, 5)))
```

The category multiple is calibrated from the snapshot itself: the median market-cap/TVL ratio of the live-token protocols in that category, shrunk toward the global median and clamped to [0.05, 0.90]. Categories with fewer than two live comparables use the global median. Age is the days since the protocol was first listed; a protocol with no listing date counts as 365 days old. No protocol name is ever special-cased.

The board covers all 40 watchlist protocols plus every other pre-token protocol the watchlist's own rule keeps: not an exchange, not a bridge or liquid-staking product, not a versioned pool, not a wrapped or staked product. Each row carries a seven-step farm plan generated from the protocol's category, chains, TVL and age, with what each step costs and how long it takes. A protocol is said to record no token, never to have none: the snapshot's record is not proof.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
