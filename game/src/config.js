// Sunnybrook Farm — tuning and content tables.
// Every number the game balances on lives here so the other files stay about
// behaviour, not magic constants. Crop and season names are original.

export const TILE = 48;
export const FIELD_COLS = 12;
export const FIELD_ROWS = 6;
export const FIELD_X = 264;
export const FIELD_Y = 216;
export const NORTH_COLS = 6;
export const NORTH_ROWS = 3;
export const NORTH_X = 264;
export const NORTH_Y = 64;

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const ENERGY_MAX = 100;
export const COST = { till: 4, plant: 2, water: 2, harvest: 2, place: 3 };

// One season lasts this many days; the year cycles Spring, Summer, Autumn, Winter.
export const SEASON_LENGTH = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

// Crops: points are growth points; a watered tile gains 1 point a night,
// plus 1 more when the crop is in one of its seasons.
export const CROPS = {
  goldcorn: {
    id: 'goldcorn',
    name: 'Goldcorn',
    seedPrice: 5,
    sellPrice: 14,
    points: 3,
    seasons: ['Spring', 'Summer'],
    sprout: '#7ec850',
    leaf: '#4da33a',
    fruit: '#f2c230',
    blurb: 'Fast and sunny. Grows best in Spring and Summer.',
  },
  rubytom: {
    id: 'rubytom',
    name: 'Rubytom',
    seedPrice: 12,
    sellPrice: 30,
    points: 4,
    seasons: ['Summer', 'Autumn'],
    sprout: '#6fbf5a',
    leaf: '#3e8f3a',
    fruit: '#e0453a',
    blurb: 'Plump red fruit. Loves Summer and Autumn sun.',
  },
  azureberry: {
    id: 'azureberry',
    name: 'Azureberry',
    seedPrice: 22,
    sellPrice: 55,
    points: 5,
    seasons: ['Autumn', 'Winter'],
    sprout: '#8a9bd8',
    leaf: '#5a6fc0',
    fruit: '#4a5fd0',
    blurb: 'Slow, cool-weather berries. Worth the wait.',
  },
};
export const CROP_ORDER = ['goldcorn', 'rubytom', 'azureberry'];

export const EGG_SELL = 8;

// Upgrades sold in the market. Each one opens a new way to play.
export const UPGRADES = {
  sprinkler: {
    id: 'sprinkler',
    name: 'Brass Sprinkler',
    price: 150,
    blurb: 'Waters the 3x3 soil around it every morning.',
  },
  northfield: {
    id: 'northfield',
    name: 'North Field',
    price: 200,
    blurb: 'Clears the north plots: 6 more rows of soil to farm.',
  },
  hen: {
    id: 'hen',
    name: 'Extra Hen',
    price: 60,
    blurb: 'One more hen in the coop, one more egg each morning.',
  },
};
export const MAX_HENS = 4;

export const TOOLS = {
  hoe: { id: 'hoe', name: 'Hoe', short: 'Hoe', key: '1', cost: COST.till },
  plant: { id: 'plant', name: 'Seeds', short: 'Seeds', key: '2', cost: COST.plant },
  water: { id: 'water', name: 'Watering Can', short: 'Can', key: '3', cost: COST.water },
  harvest: { id: 'harvest', name: 'Harvest Hands', short: 'Pick', key: '4', cost: COST.harvest },
};
export const TOOL_ORDER = ['hoe', 'plant', 'water', 'harvest'];

// Warm palette for the whole farm.
export const PALETTE = {
  grass: '#8fbf5f',
  grassDark: '#7daa4e',
  grassLight: '#a2cf74',
  soil: '#8a5a34',
  soilDark: '#6f4525',
  soilWet: '#5d3a20',
  soilWetDark: '#4a2d18',
  path: '#c9a86a',
  wood: '#7a5230',
  woodLight: '#9a6b3f',
  roof: '#c65b3c',
  cream: '#f6e8c8',
  ink: '#3a2a1a',
  hud: '#fff7e0',
  water: '#5fb3d9',
  waterDark: '#3e8fb5',
};
