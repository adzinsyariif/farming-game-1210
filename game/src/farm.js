// Sunnybrook Farm — the soil: tilling, planting, watering, harvesting,
// and what the night does to every watered crop, every hen, every sheep
// and every cow before the next morning's orders arrive.

import { CROPS, COST, ENERGY_MAX, FIELD_COLS, FIELD_ROWS, NORTH_COLS, NORTH_ROWS } from './config.js';
import { cropInSeason, isReady, say } from './state.js';
import { generateDailyOrders } from './orders.js';
import { weatherForDay, merchantForDay } from './weather.js';
import { checkGoal } from './goals.js';
import { saveGame } from './save.js';
import { addXp, XP } from './mastery.js';
import { tickPreserving } from './processing.js';

export function spendEnergy(state, amount) {
  if (state.energy < amount) {
    say(state, 'Out of energy — sleep at the farmhouse to rest.');
    return false;
  }
  state.energy -= amount;
  return true;
}

export function till(state, tile) {
  if (!tile) return false;
  if (tile.sprinkler) { say(state, 'A sprinkler stands here.'); return false; }
  if (tile.tilled) { say(state, 'Already tilled.'); return false; }
  if (!spendEnergy(state, COST.till)) return false;
  tile.tilled = true;
  tile.watered = false;
  addXp(state, XP.till);
  return true;
}

export function plant(state, tile) {
  if (!tile) return false;
  if (!tile.tilled) { say(state, 'Till the soil with the hoe first.'); return false; }
  if (tile.crop) { say(state, 'Something already grows here.'); return false; }
  const pick = state.seedPick;
  if ((state.seeds[pick] || 0) <= 0) {
    say(state, `No ${CROPS[pick].name} seeds left — buy more at the market.`);
    return false;
  }
  if (!spendEnergy(state, COST.plant)) return false;
  state.seeds[pick] -= 1;
  tile.crop = pick;
  tile.points = 0;
  tile.watered = false;
  state.stats.planted += 1;
  addXp(state, XP.plant);
  return true;
}

export function water(state, tile) {
  if (!tile) return false;
  if (!tile.tilled) { say(state, 'Nothing to water here.'); return false; }
  if (tile.watered) { say(state, 'Already watered today.'); return false; }
  if (!spendEnergy(state, COST.water)) return false;
  tile.watered = true;
  state.stats.watered += 1;
  addXp(state, XP.water);
  return true;
}

export function harvest(state, tile) {
  if (!tile) return false;
  if (!tile.crop) { say(state, 'Nothing to harvest here.'); return false; }
  if (!isReady(tile)) {
    say(state, `${CROPS[tile.crop].name} is still growing — water it and wait.`);
    return false;
  }
  if (!spendEnergy(state, COST.harvest)) return false;
  state.harvest[tile.crop] += 1;
  state.stats.harvested += 1;
  tile.crop = null;
  tile.points = 0;
  tile.watered = false;
  addXp(state, XP.harvest);
  return true;
}

export function placeSprinkler(state, tile) {
  if (!tile) return false;
  if (state.sprinklers <= 0) { say(state, 'No sprinkler in your pack — buy one at the market.'); return false; }
  if (!tile.tilled) { say(state, 'Till the soil first, then place the sprinkler.'); return false; }
  if (tile.crop) { say(state, 'A crop grows here — pick an empty tilled tile.'); return false; }
  if (tile.sprinkler) { say(state, 'A sprinkler already stands here.'); return false; }
  if (!spendEnergy(state, COST.place)) return false;
  tile.sprinkler = true;
  state.sprinklers -= 1;
  return true;
}

function growTile(state, tile) {
  if (!tile.crop) { tile.watered = false; return; }
  if (tile.watered) {
    tile.points += 1;
    if (cropInSeason(tile.crop, state.day)) tile.points += 1;
  }
  tile.watered = false;
}

function sprinklerWaters(state, tile, col, row, field) {
  const tiles = field === 'north' ? state.north : state.soil;
  const cols = field === 'north' ? NORTH_COLS : FIELD_COLS;
  const rows = field === 'north' ? NORTH_ROWS : FIELD_ROWS;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const c = col + dc, r = row + dr;
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const t = tiles[r * cols + c];
      if (t.tilled && !t.sprinkler) t.watered = true;
    }
  }
}

// Rain waters every tilled tile on both fields, so a rainy morning
// starts with the watering already done.
function waterAllTiles(state) {
  for (const t of state.soil) if (t.tilled) t.watered = true;
  if (state.northUnlocked) for (const t of state.north) if (t.tilled) t.watered = true;
}

// One night passes: rain waters the fields first, sprinklers water
// next, watered crops grow (unless a storm holds them back), the shed
// finishes its jars, hens lay, sheep grow their wool back, cows fill up
// with milk, and the board pins up three fresh orders for the new day.
// Then the farm saves itself.
export function sleepNight(state) {
  const weather = state.weather || 'sunny';
  const storm = weather === 'storm';
  const rain = weather === 'rain' || storm;
  if (rain) waterAllTiles(state);
  const waterField = (tiles, cols, rows, field) => {
    tiles.forEach((tile, i) => {
      if (tile.sprinkler) sprinklerWaters(state, tile, i % cols, Math.floor(i / cols), field);
    });
  };
  waterField(state.soil, FIELD_COLS, FIELD_ROWS, 'main');
  if (state.northUnlocked) waterField(state.north, NORTH_COLS, NORTH_ROWS, 'north');
  if (!storm) {
    state.soil.forEach((t) => growTile(state, t));
    if (state.northUnlocked) state.north.forEach((t) => growTile(state, t));
  }
  for (let i = 0; i < state.hens; i++) {
    state.eggsOnGround.push({ x: 1010 + i * 34, y: 420 + (i % 2) * 26 });
  }
  for (const sheep of state.sheep) {
    sheep.woolNights += 1;
    if (sheep.woolNights >= 2) sheep.woolReady = true;
  }
  for (const cow of state.cows) cow.milkReady = true;
  state.day += 1;
  state.energy = state.energyMax || ENERGY_MAX;
  state.slept = true;
  // The shed finishes its jars overnight, so preserves wait in the pack.
  tickPreserving(state);
  state.weather = weatherForDay(state.day);
  state.merchant = merchantForDay(state.day);
  generateDailyOrders(state);
  const notes = [];
  if (rain && !storm) notes.push('Rain watered the fields overnight.');
  if (storm) notes.push('A storm rolled through — the crops held, but did not grow.');
  if (state.merchant) notes.push('The travelling merchant is in town — fish sell double today!');
  if (notes.length > 0) say(state, notes.join(' '));
  checkGoal(state);
  saveGame(state);
}
