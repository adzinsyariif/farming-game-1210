// Sunnybrook Farm — screenshot staging: ?shot=cover|orders|market|animals
// grows a rich, complete farm in code so every screenshot shows the game
// at its best, never an empty field. These presets only run when the
// page is opened with a shot query; normal play always starts on Day 1.
// The cover is a bright summer morning with the farmer hoeing in a full
// field: every crop at every stage, the north field open, the shed
// steaming, the animals out — the whole game in one frame.

import { tileAt } from './state.js';
import { generateDailyOrders } from './orders.js';
import { merchantForDay } from './weather.js';
import { setExperience } from './mastery.js';

function setTile(state, field, col, row, patch) {
  const tile = tileAt(state, col, row, field);
  if (!tile) return;
  Object.assign(tile, patch);
}

function plantRow(state, field, row, plan) {
  // plan: one entry per column: null (bare), 'till', or [crop, points, watered]
  plan.forEach((entry, col) => {
    if (entry === null) return;
    if (entry === 'till') { setTile(state, field, col, row, { tilled: true }); return; }
    const [crop, points, watered] = entry;
    setTile(state, field, col, row, { tilled: true, crop, points, watered: !!watered });
  });
}

function stockUp(state, coins, seeds, harvest, eggs, wool, milk, fish) {
  state.coins = coins;
  Object.assign(state.seeds, seeds);
  Object.assign(state.harvest, harvest);
  state.eggs = eggs;
  state.wool = wool || 0;
  state.milk = milk || 0;
  if (fish) Object.assign(state.fish, fish);
}

// Jars of preserves in the pack, and batches still cooking in the shed.
function stockPreserves(state, jars, preserving) {
  if (jars) Object.assign(state.jars, jars);
  if (preserving) state.preserving = preserving;
}

// The goal chip's number for a staged farm, with its milestones
// already banked so no toast pops up mid-screenshot.
function setGoal(state, earned) {
  state.stats.earned = earned;
  state.goalMilestones = [500, 1000, 1500].filter((m) => earned >= m);
}

// A staged farmer's level: experience, the energy cap it earns, and a
// full energy bar, so the HUD's level chip reads in every screenshot.
function setLevel(state, xp) {
  setExperience(state, xp);
  state.energy = state.energyMax;
}

export function applyShot(state, shot) {
  state.helpOpen = false;
  // Staged farms are past Day 1: no tutorial box in any screenshot,
  // and the goal milestones already banked, so no toast pops mid-shot.
  state.tutorialDone = true;
  // Staged farms play under a clear sky unless the shot says otherwise.
  state.weather = 'sunny';
  if (shot === 'cover') {
    state.day = 8;
    // A bright summer morning, the farmer hoeing in the middle of a
    // full field: all eight crops at all four stages, the north field
    // open and planted, the shed steaming, the animals out — the whole
    // game in one frame, with nothing left as an empty grey box.
    state.atmosphere = 'day';
    state.hasRod = true;
    state.northUnlocked = true;
    setGoal(state, 612);
    setLevel(state, 70);
    stockUp(state, 156,
      { springpea: 6, goldcorn: 8, sunmelon: 2, rubytom: 5, pumpking: 1, azureberry: 2, frostcarrot: 0, moonbean: 1 },
      { springpea: 3, goldcorn: 4, rubytom: 2, sunmelon: 0, pumpking: 0, azureberry: 0, frostcarrot: 0, moonbean: 0 },
      3, 1, 0, { perch: 2, carp: 1, koi: 0 });
    stockPreserves(state, { goldcorn: 2, rubytom: 1 },
      [{ crop: 'sunmelon', jars: 2, readyDay: 9 }]);
    plantRow(state, 'north', 0, [['goldcorn', 3, true], ['sunmelon', 2, true], ['rubytom', 3, true], ['goldcorn', 2, true], ['springpea', 2, true], 'till']);
    plantRow(state, 'north', 1, [['sunmelon', 3, true], ['goldcorn', 2, true], ['rubytom', 2, true], 'till', 'till', null]);
    plantRow(state, 'north', 2, ['till', ['goldcorn', 1, true], ['springpea', 0, false], null, null, null]);
    plantRow(state, 'main', 0, [['springpea', 2, true], ['springpea', 1, true], ['goldcorn', 3, true], ['goldcorn', 2, true], ['sunmelon', 2, true], ['rubytom', 3, true], ['rubytom', 2, false], ['moonbean', 2, true], ['goldcorn', 1, false], 'till', 'till', null]);
    plantRow(state, 'main', 1, [['goldcorn', 2, true], ['goldcorn', 3, false], ['springpea', 2, true], ['rubytom', 4, true], ['rubytom', 3, true], ['sunmelon', 3, true], ['goldcorn', 3, true], ['moonbean', 1, false], ['springpea', 0, true], 'till', null, null]);
    plantRow(state, 'main', 2, [['rubytom', 3, true], ['goldcorn', 3, true], ['pumpking', 2, true], ['springpea', 2, true], ['azureberry', 2, true], ['sunmelon', 1, true], 'till', 'till', null, null, null, null]);
    plantRow(state, 'main', 3, ['till', 'till', ['goldcorn', 1, true], ['springpea', 0, false], ['frostcarrot', 2, true], 'till', ['sunmelon', 0, true], ['goldcorn', 0, false], null, null, null, null]);
    plantRow(state, 'main', 4, [['springpea', 3, true], ['goldcorn', 2, true], ['rubytom', 3, true], ['sunmelon', 2, true], 'till', 'till', null, null, null, null, null, null]);
    plantRow(state, 'main', 5, ['till', 'till', ['goldcorn', 2, true], ['springpea', 1, false], 'till', 'till', 'till', 'till', 'till', 'till', 'till', null]);
    state.sheep.push({ x: 150, y: 380, dx: 0, dy: 0, phase: 1, woolNights: 2, woolReady: true });
    state.cows.push({ x: 190, y: 430, phase: 0, milkReady: true });
    state.eggsOnGround = [{ x: 1010, y: 420 }, { x: 1044, y: 446 }];
    // The farmer stands in the field itself, hoe raised over the soil
    // he is working — the character with a tool, where the game is.
    state.player.x = 700;
    state.player.y = 470;
    state.player.face = -1;
    state.tool = 'hoe';
    state.player.swing = 0.6;
    state.player.swingTool = 'hoe';
  } else if (shot === 'orders') {
    state.day = 9;
    // A rainy morning: streaks over the farm, wet soil glistening, and
    // the orders board still to fill — the weather system, visible.
    state.weather = 'rain';
    setGoal(state, 720);
    setLevel(state, 30);
    stockUp(state, 186,
      { springpea: 4, goldcorn: 6, sunmelon: 3, rubytom: 4, pumpking: 2, azureberry: 1, frostcarrot: 0, moonbean: 1 },
      { springpea: 2, goldcorn: 5, sunmelon: 2, rubytom: 3, pumpking: 0, azureberry: 0, frostcarrot: 0, moonbean: 0 },
      4, 2, 1);
    stockPreserves(state, { rubytom: 2 }, []);
    plantRow(state, 'main', 0, [['goldcorn', 3, true], ['goldcorn', 2, true], ['sunmelon', 3, true], ['sunmelon', 2, false], ['rubytom', 3, true], ['rubytom', 4, true], ['goldcorn', 2, true], 'till', null, null, null, null]);
    plantRow(state, 'main', 1, [['sunmelon', 2, true], ['goldcorn', 3, true], ['rubytom', 2, true], ['rubytom', 3, false], ['goldcorn', 3, true], ['sunmelon', 4, true], ['moonbean', 2, true], 'till', null, null, null, null]);
    plantRow(state, 'main', 2, [['rubytom', 2, false], ['goldcorn', 2, true], ['sunmelon', 1, false], ['goldcorn', 3, true], 'till', 'till', null, null, null, null, null, null]);
    plantRow(state, 'main', 3, ['till', ['goldcorn', 1, true], ['springpea', 0, false], ['rubytom', 1, true], 'till', null, null, null, null, null, null, null]);
    state.sheep.push({ x: 120, y: 340, dx: 0, dy: 0, phase: 0, woolNights: 1, woolReady: false });
    // Farmer in the pasture, left of the orders panel, tool raised:
    // the panel (x 320..960) hides the middle of the frame, so the
    // farmer must stand outside it for the shot to show all four elements.
    state.player.x = 150;
    state.player.y = 420;
    state.player.face = 1;
    state.tool = 'harvest';
    state.player.swing = 0.6;
    state.player.swingTool = 'harvest';
    state.ordersOpen = true;
  } else if (shot === 'market') {
    state.day = 12;
    state.hasRod = true;
    setGoal(state, 1050);
    setLevel(state, 45);
    stockUp(state, 214,
      { springpea: 2, goldcorn: 4, sunmelon: 3, rubytom: 3, pumpking: 2, azureberry: 2, frostcarrot: 0, moonbean: 1 },
      { springpea: 1, goldcorn: 7, sunmelon: 4, rubytom: 4, pumpking: 1, azureberry: 2, frostcarrot: 0, moonbean: 0 },
      5, 3, 2, { perch: 2, carp: 0, koi: 0 });
    stockPreserves(state, { goldcorn: 3, rubytom: 2 }, []);
    plantRow(state, 'main', 0, [['goldcorn', 3, true], ['goldcorn', 2, true], ['sunmelon', 4, true], ['sunmelon', 3, true], ['rubytom', 3, true], ['rubytom', 4, true], ['goldcorn', 3, true], 'till', null, null, null, null]);
    plantRow(state, 'main', 1, [['sunmelon', 2, false], ['goldcorn', 2, true], ['rubytom', 3, true], ['sunmelon', 3, true], ['goldcorn', 3, true], 'till', null, null, null, null, null, null]);
    plantRow(state, 'main', 2, [['rubytom', 2, false], ['goldcorn', 2, true], ['sunmelon', 1, false], ['goldcorn', 3, true], 'till', 'till', null, null, null, null, null, null]);
    plantRow(state, 'main', 3, ['till', 'till', ['goldcorn', 1, true], ['springpea', 0, false], 'till', null, null, null, null, null, null, null]);
    state.sheep.push({ x: 150, y: 380, dx: 0, dy: 0, phase: 2, woolNights: 2, woolReady: true });
    state.cows.push({ x: 190, y: 430, phase: 1, milkReady: true });
    // Farmer in the pasture, left of the market panel, hoe raised:
    // the panel (x 310..970, y 88..662) hides the middle of the frame.
    // (The panel itself stays centred: the playtest clicks its tabs and
    // rows at fixed coordinates, so moving it would break the tests.)
    state.player.x = 110;
    state.player.y = 440;
    state.player.face = 1;
    state.tool = 'hoe';
    state.player.swing = 0.6;
    state.player.swingTool = 'hoe';
    state.shopOpen = true;
    state.shopTab = 'sell';
  } else if (shot === 'animals') {
    state.day = 34;
    state.northUnlocked = true;
    state.sprinklers = 0;
    setGoal(state, 1640);
    setLevel(state, 200);
    stockUp(state, 342,
      { springpea: 1, goldcorn: 3, sunmelon: 1, rubytom: 2, pumpking: 6, azureberry: 4, frostcarrot: 5, moonbean: 1 },
      { springpea: 0, goldcorn: 2, sunmelon: 0, rubytom: 1, pumpking: 5, azureberry: 6, frostcarrot: 3, moonbean: 0 },
      6, 4, 2);
    stockPreserves(state, { pumpking: 2, azureberry: 2 },
      [{ crop: 'frostcarrot', jars: 2, readyDay: 35 }]);
    plantRow(state, 'north', 0, [['azureberry', 4, true], ['azureberry', 3, true], ['frostcarrot', 3, true], ['frostcarrot', 2, true], ['azureberry', 5, true], ['azureberry', 2, true]]);
    plantRow(state, 'north', 1, [['frostcarrot', 3, true], ['azureberry', 2, true], ['frostcarrot', 2, false], ['azureberry', 4, true], ['azureberry', 3, true], 'till']);
    plantRow(state, 'north', 2, [['azureberry', 2, true], ['frostcarrot', 2, true], 'till', 'till', null, null]);
    plantRow(state, 'main', 0, [['pumpking', 4, true], ['azureberry', 3, true], ['frostcarrot', 3, true], ['azureberry', 4, true], ['pumpking', 2, false], ['frostcarrot', 3, true], 'till', 'till', null, null, null, null]);
    plantRow(state, 'main', 1, [['azureberry', 3, true], ['frostcarrot', 2, true], ['pumpking', 4, true], ['azureberry', 3, true], ['frostcarrot', 3, true], ['pumpking', 2, true], ['azureberry', 1, false], 'till', null, null, null, null]);
    plantRow(state, 'main', 2, [['frostcarrot', 3, false], ['azureberry', 4, true], ['azureberry', 3, true], ['pumpking', 2, true], 'till', null, null, null, null, null, null, null]);
    plantRow(state, 'main', 3, [['azureberry', 2, true], ['frostcarrot', 2, true], ['pumpking', 3, true], 'till', 'till', null, null, null, null, null, null, null]);
    plantRow(state, 'main', 4, ['till', ['frostcarrot', 1, false], ['azureberry', 2, true], null, null, null, null, null, null, null, null, null]);
    setTile(state, 'main', 9, 0, { tilled: true, crop: null, sprinkler: true });
    state.eggsOnGround = [{ x: 1010, y: 420 }, { x: 1044, y: 446 }, { x: 1078, y: 420 }];
    state.hens = 3;
    state.henSpots.push({ x: 1150, y: 320, dx: 0, dy: 0, phase: 1 });
    state.sheep.push(
      { x: 90, y: 330, dx: 0, dy: 0, phase: 0, woolNights: 2, woolReady: true },
      { x: 150, y: 380, dx: 0, dy: 0, phase: 1, woolNights: 2, woolReady: true },
      { x: 200, y: 320, dx: 0, dy: 0, phase: 2, woolNights: 1, woolReady: false },
    );
    state.cows.push({ x: 190, y: 430, phase: 0, milkReady: true });
    state.player.x = 320;
    state.player.y = 520;
    state.player.face = -1;
    state.tool = 'harvest';
    state.player.swing = 0.5;
    state.player.swingTool = 'harvest';
  } else {
    return;
  }
  // The merchant follows the staged day — except the market shot, which
  // stages a merchant morning on purpose to show the doubled fish price.
  state.merchant = shot === 'market' ? true : merchantForDay(state.day);
  // The staged day gets its own orders, so the board matches the morning.
  generateDailyOrders(state);
}
