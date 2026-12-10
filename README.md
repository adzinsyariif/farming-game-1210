[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/adzinsyariif/farming-game-1210/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/adzinsyariif/farming-game-1210/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

# Sunnybrook Farm

A cozy 2D top-down farming game, drawn entirely in code and played in a desktop browser with no build step and no network requests. Made for the make.fun bounty [Make the best farming game](https://make.fun/bounty/best-farming-game-20261210-0800).

## How to play

Serve `game/` with any static server (or `node serve.ts`) and open it in desktop Chrome.

- **WASD / arrows** — walk the farm
- **Click a tile** (or **Space** ahead of you) — use the equipped tool
- **1–4** — Hoe, Seeds, Watering Can, Harvest Hands · **5** — place a sprinkler
- **Q** — switch seed type · **E** — collect eggs, shear sheep, milk cows / sleep at the farmhouse
- **B** — market · **O** — daily orders · **C** — calendar · **N** — sleep · **H** — help · **M** — sound

## The loop

Till soil with the hoe, plant seeds, water them every day, and watch crops grow through four visible stages. Watered crops grow overnight — faster in their favourite season. Harvest, sell at the market, buy more seeds, and spend coins on a brass sprinkler, the north field, or more animals.

Every morning the orders board pins up three new requests from the townsfolk — fill one from your harvest and produce and it pays 60% above market. Prices move with the seasons: a crop peaks in its best season, and the town's wanted crop of the day pays half again. Hens lay an egg each morning, sheep grow wool back over two sleeps, and cows give fresh milk every morning. Sleep at the farmhouse to end the day and refill your energy.

Eight original crops: **Springpea** (fast, Spring), **Goldcorn** (Spring/Summer), **Sunmelon** (slow and dear, Summer), **Rubytom** (Summer/Autumn), **Pumpking** (Autumn), **Azureberry** (slow and dear, Autumn/Winter), **Frostcarrot** (Winter), **Moonbean** (rare, any season). Four seasons of ten days each, with a calendar to plan around.

## Files

| File | Job |
|---|---|
| `game/src/main.js` | Game loop and wiring |
| `game/src/config.js` | Tuning, crops, animals, seasons, palette |
| `game/src/state.js` | Game state, days and seasons |
| `game/src/farm.js` | Soil, planting, growth, sleep |
| `game/src/player.js` | Movement and tool swings |
| `game/src/crops.js` | Crop art by growth stage |
| `game/src/animals.js` | Hens and eggs |
| `game/src/livestock.js` | Sheep, cows, shearing and milking |
| `game/src/orders.js` | Daily orders board |
| `game/src/prices.js` | Seasonal prices and the wanted crop |
| `game/src/shop.js` | Market buying, selling, upgrades |
| `game/src/calendar.js` | Calendar and season chart |
| `game/src/audio.js` | Synthesized WebAudio sounds |
| `game/src/sprites.js` | Farmer, buildings, pasture, nature |
| `game/src/render.js` | World, HUD and panels |
| `game/src/input.js` | Keyboard and mouse |
| `game/src/ui.js` | Clicks: buttons, tools, shop, orders |
| `game/src/shots.js` | Screenshot staging presets |

All art is drawn in code and all sound is synthesized with WebAudio — no external files.

## License

MIT — see `LICENSE`.
