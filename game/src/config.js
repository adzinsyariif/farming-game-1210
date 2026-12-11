// Sunnybrook Farm — tuning and content tables.
// Every number the game balances on lives here so the other files stay
// about behaviour, not magic constants. Crop and animal names are original.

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

// Pasture fence bounds for the sheep and cows (bottom-left of the farm).
export const PASTURE = { x: 44, y: 286, w: 204, h: 176 };

export const ENERGY_MAX = 100;
// A farmer's energy cap grows with mastery: 100 on Day 1, then +10 per
// level (see mastery.js). state.energyMax holds the live cap.
export const COST = { till: 4, plant: 2, water: 2, harvest: 2, place: 3, shear: 4, milk: 2, fish: 2 };

// One season lasts this many days; the year cycles Spring, Summer, Autumn, Winter.
export const SEASON_LENGTH = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

// Crops: points are growth points; a watered tile gains 1 point a night,
// plus 1 more when the crop is in one of its seasons. peak names the
// season where the crop fetches its best price at market.
export const CROPS = {
  springpea: {
    id: 'springpea', short: 'Pea', name: 'Springpea',
    seedPrice: 4, sellPrice: 11, points: 2,
    seasons: ['Spring'], peak: 'Spring',
    sprout: '#8fd45a', leaf: '#4da33a', fruit: '#a8e05a', shape: 'pod',
    blurb: 'Quick spring pods. In and out in a night or two.',
  },
  goldcorn: {
    id: 'goldcorn', short: 'Corn', name: 'Goldcorn',
    seedPrice: 5, sellPrice: 14, points: 3,
    seasons: ['Spring', 'Summer'], peak: 'Summer',
    sprout: '#7ec850', leaf: '#4da33a', fruit: '#f2c230', shape: 'kernels',
    blurb: 'Fast and sunny. Grows best in Spring and Summer.',
  },
  sunmelon: {
    id: 'sunmelon', short: 'Melon', name: 'Sunmelon',
    seedPrice: 18, sellPrice: 48, points: 5,
    seasons: ['Summer'], peak: 'Summer',
    sprout: '#6fbf5a', leaf: '#2f7d32', fruit: '#ff9a3c', shape: 'melon',
    blurb: 'A heavy summer melon. Slow, but the market loves it.',
  },
  rubytom: {
    id: 'rubytom', short: 'Tomato', name: 'Rubytom',
    seedPrice: 12, sellPrice: 30, points: 4,
    seasons: ['Summer', 'Autumn'], peak: 'Autumn',
    sprout: '#6fbf5a', leaf: '#3e8f3a', fruit: '#e0453a', shape: 'round',
    blurb: 'Plump red fruit. Loves Summer and Autumn sun.',
  },
  pumpking: {
    id: 'pumpking', short: 'Pumpkin', name: 'Pumpking',
    seedPrice: 16, sellPrice: 42, points: 5,
    seasons: ['Autumn'], peak: 'Autumn',
    sprout: '#7ab85a', leaf: '#3a7d2e', fruit: '#e8821e', shape: 'pumpkin',
    blurb: 'Big orange pumpking for autumn feasts.',
  },
  azureberry: {
    id: 'azureberry', short: 'Berry', name: 'Azureberry',
    seedPrice: 22, sellPrice: 55, points: 5,
    seasons: ['Autumn', 'Winter'], peak: 'Winter',
    sprout: '#8a9bd8', leaf: '#5a6fc0', fruit: '#4a5fd0', shape: 'berry',
    blurb: 'Slow, cool-weather berries. Worth the wait.',
  },
  frostcarrot: {
    id: 'frostcarrot', short: 'Carrot', name: 'Frostcarrot',
    seedPrice: 8, sellPrice: 20, points: 3,
    seasons: ['Winter'], peak: 'Winter',
    sprout: '#9ac86a', leaf: '#5a9a3a', fruit: '#ff7a2e', shape: 'carrot',
    blurb: 'Sweet under frost. The only thing that hurries in Winter.',
  },
  moonbean: {
    id: 'moonbean', short: 'Bean', name: 'Moonbean',
    seedPrice: 30, sellPrice: 70, points: 6,
    seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], peak: 'Spring',
    sprout: '#b8a8e8', leaf: '#7a68c8', fruit: '#e8e0ff', shape: 'bean',
    blurb: 'A rare pale bean that grows in any season, slowly.',
  },
};
export const CROP_ORDER = [
  'springpea', 'goldcorn', 'sunmelon', 'rubytom',
  'pumpking', 'azureberry', 'frostcarrot', 'moonbean',
];

// Animal produce: what a morning in the yard is worth.
export const PRODUCE = {
  egg: { id: 'egg', name: 'Egg', sellPrice: 8 },
  wool: { id: 'wool', name: 'Wool', sellPrice: 18 },
  milk: { id: 'milk', name: 'Milk', sellPrice: 15 },
};

// Fish in the pond: the common perch, the shy moon carp, and the rare
// golden koi that is worth a whole morning of harvest.
export const FISH = {
  perch: { id: 'perch', name: 'Sunny Perch', price: 12 },
  carp: { id: 'carp', name: 'Moon Carp', price: 25 },
  koi: { id: 'koi', name: 'Golden Koi', price: 60 },
};

// The Year 1 goal: earn this many coins before the year ends (Day 40).
export const GOAL_TARGET = 2000;
export const GOAL_DEADLINE_DAY = 40;
export const GOAL_MILESTONES = [500, 1000, 1500];

// The day-1 tutorial, one real job per step.
export const TUTORIAL_STEPS = [
  'Welcome! Till a tile: press 1, then click the field.',
  'Plant a seed: press 2, pick a seed, click the tilled tile.',
  'Water it: press 3, then click the crop you planted.',
  'Sleep to grow: walk to the farmhouse and press N.',
  'Harvest when ready: press 4, click the ripe crop. Then sell it!',
];

// Upgrades sold in the market. Each one opens a new way to play.
export const UPGRADES = {
  sprinkler: {
    id: 'sprinkler', name: 'Brass Sprinkler', price: 150,
    blurb: 'Waters the 3x3 soil around it every morning.',
  },
  northfield: {
    id: 'northfield', name: 'North Field', price: 200,
    blurb: 'Clears the north plots: 6 more rows of soil to farm.',
  },
  hen: {
    id: 'hen', name: 'Extra Hen', price: 60,
    blurb: 'One more hen in the coop, one more egg each morning.',
  },
  sheep: {
    id: 'sheep', name: 'Woolly Sheep', price: 120,
    blurb: 'Grazes in the pasture. Shear it every second morning for wool.',
  },
  cow: {
    id: 'cow', name: 'Gentle Cow', price: 250,
    blurb: 'A calm cow in the pasture. Fresh milk every morning.',
  },
  fishingrod: {
    id: 'fishingrod', name: 'Fishing Rod', price: 45,
    blurb: 'A sturdy rod for the pond. Press F at the bank to cast.',
  },
};
export const MAX_HENS = 4;
export const MAX_SHEEP = 4;
export const MAX_COWS = 2;

// Daily orders: the board asks for this many of a crop, produce pays more.
export const ORDER_REWARD_MULT = 1.6;
export const ORDER_CROP_QTY = [2, 3, 4];
export const ORDER_PRODUCE_QTY = [1, 2, 3];

export const TOOLS = {
  hoe: { id: 'hoe', name: 'Hoe', short: 'Hoe', key: '1', cost: COST.till },
  plant: { id: 'plant', name: 'Seeds', short: 'Seeds', key: '2', cost: COST.plant },
  water: { id: 'water', name: 'Watering Can', short: 'Can', key: '3', cost: COST.water },
  harvest: { id: 'harvest', name: 'Harvest Hands', short: 'Pick', key: '4', cost: COST.harvest },
};
export const TOOL_ORDER = ['hoe', 'plant', 'water', 'harvest'];

// Preserving: three of one crop go into the shed, two jars of
// preserves come out the next morning, each worth twice the raw crop.
export const PRESERVE_IN = 3;
export const PRESERVE_OUT = 2;

// The preserving shed stands by the pond path; the scarecrow guards
// the main field's bottom-right corner tile.
export const SHED = { x: 950, y: 520 };
export const SCARECROW = { x: 816, y: 480 };

// Farmer levels: experience needed to reach each level after the first.
// Level 1 starts at 0; each level adds 10 max energy (see mastery.js).
export const LEVEL_XP = [0, 25, 60, 110, 175, 260, 380];

// Warm palette for the whole farm.
export const PALETTE = {
  grass: '#8fbf5f',
  grassDark: '#87b75c',
  grassLight: '#9ac868',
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
