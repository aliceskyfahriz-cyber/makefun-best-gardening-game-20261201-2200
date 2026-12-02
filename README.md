# Moonpetal Farm

[![Competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/aliceskyfahriz-cyber/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/aliceskyfahriz-cyber/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Moonpetal Farm** — a complete original gardening game for the
[best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).
Tend 24 garden beds through four seasons (20 days). Plant six original
crops — Moonpetal, Sunberry, Starcarrot, Dewmelon, Emberpepper and
Cloudbean — each with its own grow time, thirst and price. Water with the
watering can, shoo aphids, harvest when ripe, sell the harvest and buy
more seeds. Each season favours one crop, which grows a day faster;
rain waters every bed for free, snow dusts the winter beds.

## How to play

- **Mouse:** click a bed to use the current tool; click seeds, tools and buttons.
- **Keyboard:** Arrows/WASD move between beds, Space uses the tool,
  1/2/3 pick Hand / Watering Can / Shovel, Q cycles seeds, E ends the day,
  V sells the harvest, H shows help, R restarts after the year ends.
- Each action costs 1 energy (12 a day). Crops grow overnight: wet soil
  grows a full step, dry soil only a little. Mature crops left three more
  days turn overripe — pick them fast.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files.

## Screenshots

`shots.json` lists the four deterministic scenes (`?shot=<name>&seed=7`):
`1-garden.jpg` (cover: summer beds at every stage, can in hand),
`2-start.jpg` (title screen), `3-harvest.jpg` (autumn harvest),
`4-seasons.jpg` (winter, season calendar).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## License

MIT — see [LICENSE](LICENSE).
