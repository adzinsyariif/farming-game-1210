// Sunnybrook Farm — the game state: what a fresh morning looks like,
// how days and seasons roll forward, and the small helpers every file uses.

import {
  CROPS, CROP_ORDER, ENERGY_MAX, FIELD_COLS, FIELD_ROWS,
  NORTH_COLS, NORTH_ROWS, SEASONS, SEASON_LENGTH,
} from './config.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function freshStats() {
  return { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0, ordersDone: 0, sheared: 0, milked: 0, fished: 0 };
}

export function newGame() {
  const state = {
    day: 1,
    coins: 50,
    energy: ENERGY_MAX,
    // Mastery: experience and the energy cap it earns (see mastery.js).
    xp: 0,
    energyMax: ENERGY_MAX,
    // Preserving: jars ready to sell, and batches still cooking.
    jars: { springpea: 0, goldcorn: 0, rubytom: 0, sunmelon: 0, pumpking: 0, azureberry: 0, frostcarrot: 0, moonbean: 0 },
    preserving: [],
    tool: 'hoe',
    seedPick: 'springpea',
    seeds: { springpea: 5, goldcorn: 3, rubytom: 1, sunmelon: 0, pumpking: 0, azureberry: 0, frostcarrot: 0, moonbean: 0 },
    harvest: { springpea: 0, goldcorn: 0, rubytom: 0, sunmelon: 0, pumpking: 0, azureberry: 0, frostcarrot: 0, moonbean: 0 },
    eggs: 0,
    wool: 0,
    milk: 0,
    // Fishing: the rod, the catch so far, and the live cast.
    hasRod: false,
    fish: { perch: 0, carp: 0, koi: 0 },
    fishing: { active: false, phase: 'idle', timer: 0, biteAt: 0, bobX: 0, bobY: 0, casts: 0, frozen: false },
    // Weather and the travelling merchant for the current day.
    weather: 'sunny',
    merchant: false,
    // The Year 1 goal: 2,000c earned before Day 40 ends.
    goalMilestones: [],
    goalComplete: false,
    endingOpen: false,
    // Day-1 tutorial progress; the golden-hour look is for screenshots.
    tutorialStep: 0,
    tutorialDone: false,
    atmosphere: 'day',
    // Soil tiles: { tilled, watered, crop, points, sprinkler }
    soil: [],
    north: [],
    northUnlocked: false,
    sprinklers: 0,
    hens: 2,
    henSpots: [],
    eggsOnGround: [],
    // Pasture animals: sheep grow wool back over two sleeps, cows give
    // milk every morning. woolReady / milkReady say what is collectable.
    sheep: [],
    cows: [],
    shopOpen: false,
    shopTab: 'seeds',
    ordersOpen: false,
    calendarOpen: false,
    helpOpen: true,
    muted: false,
    orders: [],
    toast: '',
    toastUntil: 0,
    now: 0,
    slept: false,
    floaters: [],
    stats: freshStats(),
    decor: [],
    particles: [],
    butterflies: [],
    player: {
      x: 180, y: 430, face: 1, moving: false,
      swing: 0, swingTool: '', walkPhase: 0,
    },
  };
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      state.soil.push({ tilled: false, watered: false, crop: null, points: 0, sprinkler: false });
    }
  }
  for (let r = 0; r < NORTH_ROWS; r++) {
    for (let c = 0; c < NORTH_COLS; c++) {
      state.north.push({ tilled: false, watered: false, crop: null, points: 0, sprinkler: false });
    }
  }
  const rng = makeRng(20261210);
  state.henSpots = [
    { x: 1050, y: 300, dx: 0, dy: 0, phase: rng() * 6 },
    { x: 1120, y: 350, dx: 0, dy: 0, phase: rng() * 6 },
  ];
  // Two butterflies for warm seasons, wandering the flower beds.
  state.butterflies = [
    { x: 300, y: 620, phase: rng() * 6, hue: '#f2a0c0' },
    { x: 980, y: 610, phase: rng() * 6 + 2, hue: '#f2c230' },
  ];
  // Fixed decorations so every load of the farm looks the same.
  state.decor = [
    { kind: 'tree', x: 210, y: 100 }, { kind: 'tree', x: 40, y: 190 },
    { kind: 'tree', x: 1180, y: 120 }, { kind: 'tree', x: 60, y: 560 },
    { kind: 'tree', x: 1220, y: 560 }, { kind: 'flower', x: 210, y: 620 },
    { kind: 'flower', x: 240, y: 640 }, { kind: 'flower', x: 1010, y: 620 },
    { kind: 'flower', x: 1040, y: 600 }, { kind: 'rock', x: 1150, y: 520 },
    { kind: 'rock', x: 90, y: 330 }, { kind: 'bush', x: 1230, y: 220 },
    { kind: 'bush', x: 70, y: 220 },
    { kind: 'flower', x: 300, y: 480 }, { kind: 'flower', x: 940, y: 500 },
    { kind: 'flower', x: 880, y: 640 }, { kind: 'rock', x: 700, y: 640 },
  ];
  return state;
}

export function seasonOf(day) {
  const idx = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  return SEASONS[idx];
}

export function seasonDayOf(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / (SEASON_LENGTH * SEASONS.length)) + 1;
}

export function seasonProgress(day) {
  return seasonDayOf(day) / SEASON_LENGTH;
}

export function cropInSeason(cropId, day) {
  return CROPS[cropId].seasons.includes(seasonOf(day));
}

export function cropStage(cropId, points) {
  const need = CROPS[cropId].points;
  if (points >= need) return 3;
  if (points >= Math.ceil(need * 0.66)) return 2;
  if (points >= 1) return 1;
  return 0;
}

export function isReady(tile) {
  return tile.crop !== null && tile.points >= CROPS[tile.crop].points;
}

export function totalSeeds(state) {
  return CROP_ORDER.reduce((n, id) => n + (state.seeds[id] || 0), 0);
}

export function totalHarvest(state) {
  return CROP_ORDER.reduce((n, id) => n + (state.harvest[id] || 0), 0);
}

// How many jars of preserves the farmer is carrying, across all crops.
export function totalJars(state) {
  return CROP_ORDER.reduce((n, id) => n + (state.jars[id] || 0), 0);
}

export function tileAt(state, col, row, field) {
  if (field === 'north') {
    if (col < 0 || col >= NORTH_COLS || row < 0 || row >= NORTH_ROWS) return null;
    return state.north[row * NORTH_COLS + col];
  }
  if (col < 0 || col >= FIELD_COLS || row < 0 || row >= FIELD_ROWS) return null;
  return state.soil[row * FIELD_COLS + col];
}

export function say(state, text, ms = 2200) {
  state.toast = text;
  state.toastUntil = state.now + ms;
}

// A little "+12c" that floats up from where the coins were earned.
export function floatCoins(state, x, y, text) {
  state.floaters.push({ x, y, text, life: 1.4 });
}
