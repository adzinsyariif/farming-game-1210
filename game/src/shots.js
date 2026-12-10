// Sunnybrook Farm — screenshot staging: ?shot=cover|water|shop|season
// grows a rich, complete farm in code so every screenshot shows the game
// at its best, never an empty field. These presets only run when the
// page is opened with a shot query; normal play always starts on Day 1.

import { tileAt } from './state.js';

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

function stockUp(state, coins, seeds, harvest, eggs) {
  state.coins = coins;
  Object.assign(state.seeds, seeds);
  Object.assign(state.harvest, harvest);
  state.eggs = eggs;
}

export function applyShot(state, shot) {
  state.helpOpen = false;
  if (shot === 'cover') {
    state.day = 6;
    stockUp(state, 128, { goldcorn: 8, rubytom: 5, azureberry: 2 }, { goldcorn: 4, rubytom: 2, azureberry: 0 }, 3);
    plantRow(state, 'main', 0, [['goldcorn', 3, true], ['goldcorn', 3, true], ['goldcorn', 2, true], ['rubytom', 3, true], ['rubytom', 2, false], ['rubytom', 1, true], ['azureberry', 2, true], ['azureberry', 1, false], 'till', 'till', null, null]);
    plantRow(state, 'main', 1, [['goldcorn', 2, true], ['goldcorn', 3, false], ['goldcorn', 1, true], ['rubytom', 4, true], ['rubytom', 3, true], ['rubytom', 2, true], ['azureberry', 3, true], ['azureberry', 2, false], ['goldcorn', 0, true], 'till', null, null]);
    plantRow(state, 'main', 2, [['rubytom', 3, true], ['rubytom', 2, true], ['goldcorn', 3, true], ['goldcorn', 2, false], ['azureberry', 4, true], ['azureberry', 3, true], 'till', 'till', null, null, null, null]);
    plantRow(state, 'main', 3, ['till', 'till', ['goldcorn', 1, true], ['goldcorn', 0, false], ['rubytom', 1, true], 'till', null, null, null, null, null, null]);
    state.player.x = 560;
    state.player.y = 330;
    state.player.face = 1;
    state.tool = 'hoe';
    state.player.swing = 0.6;
    state.player.swingTool = 'hoe';
    return;
  }
  if (shot === 'water') {
    state.day = 8;
    stockUp(state, 86, { goldcorn: 6, rubytom: 4, azureberry: 1 }, { goldcorn: 2, rubytom: 1, azureberry: 0 }, 1);
    plantRow(state, 'main', 0, [['goldcorn', 2, false], ['goldcorn', 2, false], ['goldcorn', 1, false], ['rubytom', 2, false], ['rubytom', 3, true], ['rubytom', 2, true], ['azureberry', 2, false], 'till', null, null, null, null]);
    plantRow(state, 'main', 1, [['goldcorn', 3, true], ['goldcorn', 2, true], ['rubytom', 3, false], ['rubytom', 2, false], ['azureberry', 3, true], ['azureberry', 2, false], ['goldcorn', 1, false], 'till', null, null, null, null]);
    plantRow(state, 'main', 2, [['rubytom', 2, false], ['goldcorn', 2, true], ['goldcorn', 1, false], ['azureberry', 2, false], 'till', 'till', null, null, null, null, null, null]);
    state.player.x = 470;
    state.player.y = 300;
    state.player.face = 1;
    state.tool = 'water';
    state.player.swing = 0.7;
    state.player.swingTool = 'water';
    // Fresh water droplets hanging over the dry row, frozen mid-splash
    // for the screenshot: they do not fall while the shot is staged.
    for (let i = 0; i < 14; i++) {
      state.particles.push({ x: 440 + i * 10, y: 236 + (i % 3) * 10, vx: 0, vy: 0, life: 10 });
    }
    return;
  }
  if (shot === 'shop') {
    state.day = 9;
    stockUp(state, 214, { goldcorn: 4, rubytom: 3, azureberry: 2 }, { goldcorn: 7, rubytom: 4, azureberry: 2 }, 5);
    plantRow(state, 'main', 0, [['goldcorn', 3, true], ['goldcorn', 2, true], ['rubytom', 3, true], ['rubytom', 4, true], ['azureberry', 3, true], ['azureberry', 2, false], 'till', 'till', null, null, null, null]);
    plantRow(state, 'main', 1, [['goldcorn', 2, false], ['rubytom', 2, true], ['rubytom', 3, true], ['azureberry', 4, true], ['goldcorn', 3, true], 'till', null, null, null, null, null, null]);
    state.player.x = 950;
    state.player.y = 300;
    state.player.face = -1;
    state.shopOpen = true;
    return;
  }
  if (shot === 'season') {
    state.day = 24;
    state.northUnlocked = true;
    state.sprinklers = 0;
    stockUp(state, 342, { goldcorn: 3, rubytom: 6, azureberry: 4 }, { goldcorn: 5, rubytom: 6, azureberry: 3 }, 6);
    plantRow(state, 'north', 0, [['azureberry', 4, true], ['azureberry', 3, true], ['rubytom', 3, true], ['rubytom', 4, true], ['azureberry', 2, true], ['azureberry', 5, true]]);
    plantRow(state, 'north', 1, [['azureberry', 3, true], ['rubytom', 2, true], ['rubytom', 3, false], ['azureberry', 4, true], ['azureberry', 3, true], 'till']);
    plantRow(state, 'main', 0, [['rubytom', 4, true], ['rubytom', 3, true], ['azureberry', 5, true], ['azureberry', 4, true], ['rubytom', 2, false], ['goldcorn', 3, true], 'till', 'till', null, null, null, null]);
    plantRow(state, 'main', 1, [['azureberry', 3, true], ['azureberry', 2, true], ['rubytom', 4, true], ['rubytom', 3, true], ['azureberry', 5, true], ['goldcorn', 2, true], ['rubytom', 1, false], 'till', null, null, null, null]);
    plantRow(state, 'main', 2, [['rubytom', 3, false], ['azureberry', 4, true], ['azureberry', 3, true], ['rubytom', 2, true], 'till', null, null, null, null, null, null, null]);
    setTile(state, 'main', 9, 0, { tilled: true, crop: null, sprinkler: true });
    state.eggsOnGround = [{ x: 1010, y: 420 }, { x: 1044, y: 446 }, { x: 1078, y: 420 }];
    state.hens = 3;
    state.henSpots.push({ x: 1150, y: 320, dx: 0, dy: 0, phase: 1 });
    state.player.x = 620;
    state.player.y = 340;
    state.player.face = -1;
    state.tool = 'harvest';
    state.player.swing = 0.5;
    state.player.swingTool = 'harvest';
    return;
  }
}
