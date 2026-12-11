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
- **F** — cast / reel in at the pond (fishing rod required) · **V** — save now · **R R** — new game
- **Click the preserving shed** — turn 3 of one harvest into 2 jars of preserves, ready tomorrow
- **B** — market · **O** — daily orders · **C** — calendar · **N** — sleep · **H** — help · **M** — sound

## The loop

Till soil with the hoe, plant seeds, water them every day, and watch crops grow through four visible stages. Watered crops grow overnight — faster in their favourite season. Harvest, sell at the market, buy more seeds, and spend coins on a brass sprinkler, the north field, or more animals.

Every morning the orders board pins up three new requests from the townsfolk — fill one from your harvest and produce and it pays 60% above market. Prices move with the seasons: a crop peaks in its best season, and the town's wanted crop of the day pays half again. Hens lay an egg each morning, sheep grow wool back over two sleeps, and cows give fresh milk every morning. Sleep at the farmhouse to end the day and refill your energy.

The preserving shed by the pond path turns harvest into slow money: click it with three of one crop in your pack and two jars of preserves are ready the next morning, each worth twice the raw crop. And the farmer grows with the work — tilling, planting, watering, harvesting, fishing, filling orders and preserving all earn experience, and each level raises max energy by ten, so a busy farmer can do more before the day ends.

The sky has its own mind: rain waters every tilled tile overnight, and a storm holds the crops back a night — the calendar shows the next three mornings so you can plan around it. The pond is not decoration: buy a fishing rod at the market, cast from the bank with **F**, and reel in when the bobber dips. Sunny Perch, Moon Carp and the rare Golden Koi all sell at the market, and the travelling merchant (about one morning in four) pays double for fish.

There is a finish line now: the HUD tracks the Year 1 goal — **earn 2,000c before Day 40 ends** — with milestones along the way and a harvest festival when you get there. A five-step tutorial walks a new farmer through till, plant, water, sleep and harvest, and the farm saves itself to the browser every night, picking up where it left off.

Eight original crops: **Springpea** (fast, Spring), **Goldcorn** (Spring/Summer), **Sunmelon** (slow and dear, Summer), **Rubytom** (Summer/Autumn), **Pumpking** (Autumn), **Azureberry** (slow and dear, Autumn/Winter), **Frostcarrot** (Winter), **Moonbean** (rare, any season). Four seasons of ten days each, with a calendar to plan around.

## Files

| File | Job |
|---|---|
| `game/src/mastery.js` | Farmer levels: XP per job, energy cap per level |
| `game/src/processing.js` | Preserving shed: harvest in, jars out tomorrow |
| `game/src/weather.js` | Weather, forecast, travelling merchant |
| `game/src/fishing.js` | Pond fishing: cast, bite, catch |
| `game/src/goals.js` | Year 1 goal, festival, day-1 tutorial |
| `game/src/save.js` | Save / load in local storage |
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
