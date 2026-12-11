// Sunnybrook Farm — rendering: the farm, the farmer, the animals and
// every panel. The HUD is drawn big and high-contrast on purpose: the
// day, the season, the coins and the inventory must read at a glance,
// even when the screenshot is shrunk to a contact sheet.

import {
  CROPS, CROP_ORDER, FIELD_COLS, FIELD_ROWS, FIELD_X, FIELD_Y,
  NORTH_COLS, NORTH_ROWS, NORTH_X, NORTH_Y, PALETTE, TILE,
  TOOL_ORDER, TOOLS, VIEW_W, VIEW_H, GOAL_TARGET, GOAL_DEADLINE_DAY,
  SHED, SCARECROW,
} from './config.js';
import { seasonOf, seasonDayOf, totalJars } from './state.js';
import { levelForXp, levelProgress } from './mastery.js';
import { shedStatusText } from './processing.js';
import { goalProgress, goalDaysLeft, goalPercent, tutorialActive, tutorialStepText } from './goals.js';
import { totalFish } from './fishing.js';
import { seasonLabel, dayLabel, calendarRows, seasonColor, forecastText } from './calendar.js';
import { drawCrop } from './crops.js';
import { drawHen, drawEgg } from './animals.js';
import { drawSheep, drawCow, livestockHint } from './livestock.js';
import {
  drawFarmer, drawFarmhouse, drawMarketStall, drawCoop,
  drawTree, drawPond, drawSprinkler, drawPastureFence,
  drawFarmSign, drawNoticeBoard, drawButterfly,
  drawPreserveShed, drawScarecrow,
} from './sprites.js';
import { shopRows, SHOP_TABS, SHOP_TAB_LABELS, wantedLine } from './shop.js';
import { orderItemName, orderHave, ordersLeft } from './orders.js';

// Clickable regions from the last frame; main.js reads these after render.
export const regions = { tools: [], seeds: [], shop: [], shopTabs: [], orders: [], buttons: {}, tiles: [], shed: null };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawSoilTile(ctx, tile, x, y, hovered) {
  const s = TILE;
  if (!tile.tilled) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    roundRect(ctx, x + 2, y + 2, s - 4, s - 4, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    return;
  }
  ctx.fillStyle = tile.watered ? PALETTE.soilWet : PALETTE.soil;
  roundRect(ctx, x + 2, y + 2, s - 4, s - 4, 6);
  ctx.fill();
  ctx.strokeStyle = tile.watered ? PALETTE.soilWetDark : PALETTE.soilDark;
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 6, y + i * 11);
    ctx.lineTo(x + s - 6, y + i * 11);
    ctx.stroke();
  }
  if (hovered) {
    ctx.strokeStyle = '#fff7e0';
    ctx.lineWidth = 3;
    roundRect(ctx, x + 1, y + 1, s - 2, s - 2, 7);
    ctx.stroke();
  }
}

function drawField(ctx, state, tiles, cols, rows, fx, fy, time, hoverTile) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = tiles[r * cols + c];
      const x = fx + c * TILE;
      const y = fy + r * TILE;
      const hovered = hoverTile && hoverTile.col === c && hoverTile.row === r
        && hoverTile.field === (tiles === state.north ? 'north' : 'main');
      drawSoilTile(ctx, tile, x, y, hovered);
      if (tile.crop) drawCrop(ctx, tile.crop, tile.points, x, y, TILE, time);
      if (tile.sprinkler) drawSprinkler(ctx, x + TILE / 2, y + TILE / 2, time);
    }
  }
}

function coinIcon(ctx, x, y, r = 10) {
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c99a1a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'c', x, y + 1, r + 4, '#8a6a10', 'bold', 'center');
}

function seedIcon(ctx, cropId, x, y) {
  const crop = CROPS[cropId];
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.ellipse(x, y + 2, 6, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(x + 3, y - 6, 4, 2.5, -0.6, 0, Math.PI * 2); ctx.fill();
}

function produceIcon(ctx, kind, x, y) {
  if (kind === 'egg') {
    ctx.fillStyle = '#fff8e2';
    ctx.beginPath(); ctx.ellipse(x, y, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8cfae';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (kind === 'wool') {
    ctx.fillStyle = '#f7f3e8';
    ctx.beginPath(); ctx.arc(x - 3, y, 5, 0, Math.PI * 2); ctx.arc(x + 3, y, 5, 0, Math.PI * 2); ctx.arc(x, y - 4, 5, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'fish') {
    ctx.fillStyle = '#5fb3d9';
    ctx.beginPath(); ctx.ellipse(x, y, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 7, y); ctx.lineTo(x + 13, y - 5); ctx.lineTo(x + 13, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.arc(x - 4, y - 1, 1.2, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'jar') {
    // A jar of preserves: amber glass with a wooden lid.
    ctx.fillStyle = '#e8a83c';
    ctx.beginPath(); ctx.roundRect(x - 6, y - 6, 12, 15, 4); ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(x - 6, y - 9, 12, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x - 4, y - 3, 2, 9);
  } else {
    ctx.fillStyle = '#bfe3f2';
    ctx.beginPath(); ctx.roundRect(x - 5, y - 8, 10, 16, 3); ctx.fill();
    ctx.fillStyle = '#3e8fb5';
    ctx.fillRect(x - 2, y - 11, 4, 4);
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 56, VIEW_W, 3);
  // Day and season, big.
  text(ctx, `DAY ${state.day}`, 18, 29, 30, PALETTE.ink, 'bold');
  const season = seasonOf(state.day);
  ctx.fillStyle = seasonColor(season);
  roundRect(ctx, 150, 12, 168, 32, 16);
  ctx.fill();
  text(ctx, `${season} ${seasonDayOf(state.day)}/10`, 234, 29, 19, '#ffffff', 'bold', 'center');
  text(ctx, dayLabel(state.day).split('·')[1].trim(), 330, 29, 16, '#6a5138');
  // Coins.
  coinIcon(ctx, 520, 29, 13);
  text(ctx, `${state.coins}`, 540, 29, 26, PALETTE.ink, 'bold');
  // Energy bar, sized against the farmer's levelled cap — and the
  // level itself, with a thin experience bar beneath, so the farmer's
  // growth reads in the HUD and in every screenshot.
  // (v2 drew the number at x=830, where a three-digit value ran into the
  // Market button at x=852 and read as "10(".)
  const energyMax = state.energyMax || 100;
  const level = levelForXp(state.xp || 0);
  text(ctx, 'Energy', 640, 19, 13, '#6a5138');
  ctx.fillStyle = '#e0d4b8';
  roundRect(ctx, 640, 25, 150, 14, 7);
  ctx.fill();
  ctx.fillStyle = state.energy > 30 ? '#7ec850' : '#e05a4e';
  roundRect(ctx, 640, 25, Math.max(14, 150 * (state.energy / energyMax)), 14, 7);
  ctx.fill();
  text(ctx, `${state.energy}`, 800, 33, 14, PALETTE.ink, 'bold');
  text(ctx, `Lv ${level}`, 640, 50, 12, '#6a5138', 'bold');
  ctx.fillStyle = '#e0d4b8';
  roundRect(ctx, 668, 44, 122, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#c99a1a';
  roundRect(ctx, 668, 44, Math.max(9, 122 * levelProgress(state.xp || 0)), 9, 4);
  ctx.fill();
  // Buttons on the right.
  const left = ordersLeft(state);
  const buttons = [
    ['shop', 'Market (B)', 852, 96],
    ['orders', `Orders (O) · ${left}`, 952, 104],
    ['calendar', 'Calendar (C)', 1060, 96],
    ['sleep', 'Sleep (N)', 1160, 96],
  ];
  regions.buttons = {};
  for (const [id, label, x, w] of buttons) {
    ctx.fillStyle = id === 'sleep' ? '#4a7fc0' : id === 'orders' ? '#ffe9a8' : '#fff7e0';
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 2;
    roundRect(ctx, x, 10, w, 36, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, label, x + w / 2, 29, 14, id === 'sleep' ? '#fff' : PALETTE.ink, 'bold', 'center');
    regions.buttons[id] = { x, y: 10, w, h: 36 };
  }
}

function drawInventoryBar(ctx, state) {
  const y = VIEW_H - 64;
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, y, VIEW_W, 64);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, y, VIEW_W, 3);
  // Tool slots.
  regions.tools = [];
  let x = 16;
  for (const toolId of TOOL_ORDER) {
    const tool = TOOLS[toolId];
    const active = state.tool === toolId;
    ctx.fillStyle = active ? '#ffe9a8' : '#fffdf4';
    ctx.strokeStyle = active ? '#c99a1a' : '#c9b896';
    ctx.lineWidth = active ? 3 : 2;
    roundRect(ctx, x, y + 10, 52, 44, 9);
    ctx.fill();
    ctx.stroke();
    text(ctx, tool.key, x + 8, y + 21, 12, '#8a6a10', 'bold');
    text(ctx, tool.short, x + 26, y + 32, 12, PALETTE.ink, 'bold', 'center');
    regions.tools.push({ id: toolId, x, y: y + 10, w: 52, h: 44 });
    x += 58;
  }
  // Seed picker: all eight crops in a row, with a clear label like v1.
  regions.seeds = [];
  x += 6;
  text(ctx, 'Seeds:', x, y + 32, 14, '#6a5138', 'bold');
  x += 54;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const picked = state.seedPick === cropId;
    ctx.fillStyle = picked ? '#d8ecff' : '#fffdf4';
    ctx.strokeStyle = picked ? '#4a7fc0' : '#c9b896';
    ctx.lineWidth = picked ? 3 : 2;
    roundRect(ctx, x, y + 10, 70, 44, 9);
    ctx.fill();
    ctx.stroke();
    seedIcon(ctx, cropId, x + 13, y + 30);
    text(ctx, crop.short, x + 26, y + 22, 10, PALETTE.ink, 'bold');
    text(ctx, `x${state.seeds[cropId] || 0}`, x + 26, y + 40, 11, '#6a5138');
    regions.seeds.push({ id: cropId, x, y: y + 10, w: 70, h: 44 });
    x += 72;
  }
  // Harvest: labelled like v1, one dot per crop with a bigger count.
  x += 8;
  text(ctx, 'Harvest:', x, y + 32, 14, '#6a5138', 'bold');
  x += 66;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 12, y + 24, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(58,42,26,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, `${state.harvest[cropId] || 0}`, x + 12, y + 44, 13, PALETTE.ink, 'bold', 'center');
    x += 18;
  }
  // Animal produce: eggs, wool, milk — the morning's catch, and the
  // jars of preserves waiting in the pack.
  x += 4;
  const produce = [['egg', state.eggs], ['wool', state.wool], ['milk', state.milk], ['fish', totalFish(state)], ['jar', totalJars(state)]];
  for (const [kind, n] of produce) {
    produceIcon(ctx, kind, x + 8, y + 32);
    text(ctx, `x${n}`, x + 20, y + 32, 13, PALETTE.ink, 'bold');
    x += 32;
  }
}

function drawGoalChip(ctx, state) {
  // The Year 1 goal, top-right under the HUD: what the farm is working
  // toward, how far along it is, and how many mornings are left.
  const earned = goalProgress(state);
  const daysLeft = goalDaysLeft(state);
  const x = 984, y = 64, w = 282, h = 30;
  ctx.fillStyle = 'rgba(255,247,224,0.94)';
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '★', x + 14, y + 16, 16, '#c99a1a', 'bold');
  text(ctx, `Goal ${earned}/${GOAL_TARGET}c`, x + 32, y + 11, 13, PALETTE.ink, 'bold');
  text(ctx, `Day ${state.day} of ${GOAL_DEADLINE_DAY} · ${daysLeft} left`, x + 32, y + 23, 10, '#6a5138');
  ctx.fillStyle = '#e0d4b8';
  roundRect(ctx, x + 196, y + 8, 74, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  roundRect(ctx, x + 196, y + 8, Math.max(10, 74 * goalPercent(state)), 14, 7);
  ctx.fill();
}

function drawTutorialBox(ctx, state) {
  // The day-1 tutorial lives in its own box under the HUD, top-left —
  // it replaces the help line while it runs, so the two never overlap.
  const x = 16, y = 64, w = 440, h = 46;
  ctx.fillStyle = 'rgba(58,42,26,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  text(ctx, `Tutorial ${Math.min((state.tutorialStep || 0) + 1, 5)}/5`, x + 14, y + 14, 12, '#ffe9a8', 'bold');
  text(ctx, tutorialStepText(state), x + 14, y + 32, 12, '#fff7e0');
}

function drawHelpLine(ctx, state) {
  if (!state.helpOpen || tutorialActive(state)) return;
  const lines = [
    'WASD / arrows: walk   ·   Click a tile: use tool   ·   Space: use tool ahead',
    '1-4: tools   ·   Q: next seed   ·   B: market   ·   O: orders   ·   C: calendar   ·   N: sleep   ·   E: collect',
  ];
  ctx.fillStyle = 'rgba(58,42,26,0.88)';
  roundRect(ctx, 300, 64, 680, 52, 10);
  ctx.fill();
  text(ctx, lines[0], 640, 82, 15, '#fff7e0', 'bold', 'center');
  text(ctx, lines[1], 640, 104, 15, '#ffe9a8', 'bold', 'center');
}

function drawToast(ctx, state) {
  if (!state.toast || state.now > state.toastUntil) return;
  ctx.fillStyle = 'rgba(58,42,26,0.92)';
  const w = Math.min(700, 24 + state.toast.length * 8.4);
  roundRect(ctx, (VIEW_W - w) / 2, VIEW_H - 128, w, 40, 10);
  ctx.fill();
  text(ctx, state.toast, VIEW_W / 2, VIEW_H - 107, 16, '#fff7e0', 'bold', 'center');
}

function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y, 17, '#3a6a10', 'bold', 'center');
  }
  ctx.globalAlpha = 1;
}

// Rain and storm: streaks falling over the whole farm, faster and
// darker when a storm is in. Drawn over the world, under the panels.
function drawRain(ctx, state, time) {
  const storm = state.weather === 'storm';
  const drops = storm ? 90 : 60;
  const speed = storm ? 900 : 620;
  ctx.strokeStyle = storm ? 'rgba(180,200,230,0.6)' : 'rgba(190,220,245,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < drops; i++) {
    const x = (i * 97 + time * 160) % 1280;
    const y = 56 + ((i * 173 + time * speed) % 640);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 18);
    ctx.stroke();
  }
  if (storm) {
    ctx.fillStyle = 'rgba(30,40,70,0.10)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

// Golden hour: a warm wash over the farm, a low sun, and the farmhouse
// windows lit — the cover shot's atmosphere.
function drawDusk(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, 'rgba(255,150,60,0.14)');
  grad.addColorStop(0.6, 'rgba(255,120,60,0.08)');
  grad.addColorStop(1, 'rgba(80,40,120,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,190,90,0.95)';
  ctx.beginPath(); ctx.arc(640, 95, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,140,0.55)';
  ctx.beginPath(); ctx.arc(640, 95, 36, 0, Math.PI * 2); ctx.fill();
  // Farmhouse windows glow at dusk.
  ctx.fillStyle = 'rgba(255,210,110,0.95)';
  ctx.fillRect(68, 126, 18, 16);
  ctx.fillRect(134, 126, 18, 16);
}

// The fishing line: a bobber on the pond, ripples while waiting, and a
// big "!" while the bite window is open.
function drawFishing(ctx, state, time) {
  const f = state.fishing;
  if (!f.active) return;
  const bob = f.phase === 'bite' ? Math.sin(time * 20) * 3 : 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(f.bobX, f.bobY, 12 + Math.sin(time * 3) * 3, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e05a4e';
  ctx.beginPath(); ctx.arc(f.bobX, f.bobY + bob, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(f.bobX, f.bobY + bob - 3, 5, Math.PI, 0); ctx.fill();
  if (f.phase === 'bite') {
    text(ctx, '!', f.bobX, f.bobY - 26, 26, '#e05a4e', 'bold', 'center');
  }
}

// The harvest festival: the Year 1 goal is reached, and the farm
// celebrates with the season's numbers.
function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(20,16,40,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const px = 390, py = 170, pw = 500, ph = 320;
  ctx.fillStyle = PALETTE.hud;
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = '#c99a1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '★ Harvest Festival! ★', 640, py + 40, 28, PALETTE.ink, 'bold', 'center');
  text(ctx, `You earned ${goalProgress(state)}c before the end of Year 1.`, 640, py + 80, 17, '#6a5138', 'bold', 'center');
  const lines = [
    `Days on the farm: ${state.day}`,
    `Crops harvested: ${state.stats.harvested}`,
    `Orders filled: ${state.stats.ordersDone}`,
    `Fish caught: ${state.stats.fished || 0}`,
    `Animals tended: ${state.sheep.length + state.cows.length + state.hens} friends`,
  ];
  let y = py + 130;
  for (const line of lines) {
    text(ctx, line, 640, y, 16, PALETTE.ink, 'bold', 'center');
    y += 30;
  }
  text(ctx, 'The farm is yours — keep growing, or start a new year (R).', 640, py + ph - 40, 14, '#6a5138', 'bold', 'center');
  text(ctx, 'Click or press Esc to keep playing', 640, py + ph - 16, 13, '#6a5138', 'bold', 'center');
}

function drawShopPanel(ctx, state) {
  const rows = shopRows(state);
  const panelW = 660;
  const panelH = 134 + rows.length * 30;
  const px = (VIEW_W - panelW) / 2;
  const py = 88;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.hud;
  roundRect(ctx, px, py, panelW, panelH, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'Sunnybrook Market', px + 24, py + 28, 24, PALETTE.ink, 'bold');
  coinIcon(ctx, px + panelW - 110, py + 28, 12);
  text(ctx, `${state.coins}`, px + panelW - 92, py + 28, 22, PALETTE.ink, 'bold');
  text(ctx, wantedLine(state.day), px + 24, py + 54, 14, '#c65b3c', 'bold');
  // Tabs.
  regions.shopTabs = [];
  let tx = px + 24;
  for (const tab of SHOP_TABS) {
    const active = state.shopTab === tab;
    ctx.fillStyle = active ? '#4a7fc0' : '#fffdf4';
    ctx.strokeStyle = active ? '#4a7fc0' : '#c9b896';
    ctx.lineWidth = 2;
    roundRect(ctx, tx, py + 66, 110, 30, 8);
    ctx.fill();
    ctx.stroke();
    text(ctx, SHOP_TAB_LABELS[tab], tx + 55, py + 82, 14, active ? '#fff' : PALETTE.ink, 'bold', 'center');
    regions.shopTabs.push({ id: tab, x: tx, y: py + 66, w: 110, h: 30 });
    tx += 120;
  }
  text(ctx, state.merchant
    ? 'Travelling merchant in town — fish sell double today! · B or Esc to close'
    : 'Click a row to buy or sell · B or Esc to close', px + 24, py + panelH - 16, 13, '#6a5138');
  regions.shop = [];
  let y = py + 106;
  for (const row of rows) {
    ctx.fillStyle = '#fffdf4';
    roundRect(ctx, px + 14, y, panelW - 28, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#e0d4b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, row.label, px + 28, y + 9, 15, PALETTE.ink, 'bold');
    text(ctx, row.detail, px + 28, y + 22, 11, '#6a5138');
    const action = row.kind === 'seed' ? 'Buy 1' : row.kind === 'sell' || row.kind === 'produce' || row.kind === 'fish' || row.kind === 'jar' ? 'Sell all' : 'Buy';
    ctx.fillStyle = '#4a7fc0';
    roundRect(ctx, px + panelW - 96, y + 3, 82, 24, 8);
    ctx.fill();
    text(ctx, action, px + panelW - 55, y + 16, 13, '#fff', 'bold', 'center');
    text(ctx, row.owned !== '' && row.owned !== undefined ? `have ${row.owned}` : '', px + panelW - 110, y + 16, 12, '#6a5138', 'bold', 'right');
    regions.shop.push({ row, x: px + 14, y, w: panelW - 28, h: 30 });
    y += 30;
  }
}

function drawOrdersPanel(ctx, state) {
  const rows = state.orders;
  const panelW = 640;
  const panelH = 130 + rows.length * 66;
  const px = (VIEW_W - panelW) / 2;
  const py = 120;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.hud;
  roundRect(ctx, px, py, panelW, panelH, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'Orders Board — fresh every morning', px + 24, py + 30, 22, PALETTE.ink, 'bold');
  coinIcon(ctx, px + panelW - 110, py + 30, 12);
  text(ctx, `${state.coins}`, px + panelW - 92, py + 30, 22, PALETTE.ink, 'bold');
  text(ctx, 'Fill an order from your harvest and produce — it pays 60% above market.', px + 24, py + 58, 14, '#6a5138');
  regions.orders = [];
  let y = py + 78;
  for (const order of rows) {
    const have = orderHave(state, order);
    const done = order.done;
    ctx.fillStyle = done ? '#e2f2d8' : '#fffdf4';
    roundRect(ctx, px + 14, y, panelW - 28, 58, 10);
    ctx.fill();
    ctx.strokeStyle = done ? '#7ec850' : '#e0d4b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (order.kind === 'crop') seedIcon(ctx, order.item, px + 36, y + 30);
    else produceIcon(ctx, order.item, px + 36, y + 30);
    text(ctx, `${order.qty} × ${orderItemName(order)}`, px + 56, y + 18, 17, PALETTE.ink, 'bold');
    text(ctx, `${order.folk} · ${order.line}`, px + 56, y + 40, 13, '#6a5138');
    text(ctx, `have ${have}/${order.qty}`, px + panelW - 170, y + 18, 14, have >= order.qty ? '#3a6a10' : PALETTE.ink, 'bold', 'right');
    text(ctx, `${order.reward}c`, px + panelW - 170, y + 40, 15, '#c65b3c', 'bold', 'right');
    if (done) {
      text(ctx, 'Done ✓', px + panelW - 60, y + 29, 15, '#3a6a10', 'bold', 'center');
    } else {
      ctx.fillStyle = have >= order.qty ? '#4a7fc0' : '#b8ac96';
      roundRect(ctx, px + panelW - 104, y + 14, 88, 30, 8);
      ctx.fill();
      text(ctx, 'Deliver', px + panelW - 60, y + 30, 14, '#fff', 'bold', 'center');
      regions.orders.push({ order, x: px + panelW - 104, y: y + 14, w: 88, h: 30 });
    }
    y += 66;
  }
  text(ctx, 'O or Esc to close', px + 24, py + panelH - 18, 14, '#6a5138');
}

function drawCalendarPanel(ctx, state) {
  const rows = calendarRows(state.day);
  const px = 330, py = 120, pw = 620, ph = 420;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.hud;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `Sunnybrook Calendar — ${dayLabel(state.day)}`, px + 24, py + 30, 22, PALETTE.ink, 'bold');
  text(ctx, 'Each season lasts 10 days. Crops grow an extra stage overnight when watered in their season.', px + 24, py + 58, 14, '#6a5138');
  let y = py + 92;
  for (const row of rows) {
    ctx.fillStyle = row.current ? '#ffe9a8' : '#fffdf4';
    roundRect(ctx, px + 20, y, pw - 40, 56, 10);
    ctx.fill();
    ctx.fillStyle = seasonColor(row.season);
    ctx.beginPath(); ctx.arc(px + 48, y + 28, 14, 0, Math.PI * 2); ctx.fill();
    text(ctx, row.season, px + 74, y + 20, 18, PALETTE.ink, 'bold');
    text(ctx, `Best: ${row.best}`, px + 74, y + 42, 13, '#6a5138');
    text(ctx, `Peak price: ${row.peak}`, px + pw - 40, y + 20, 13, '#c65b3c', 'bold', 'right');
    if (row.current) text(ctx, `You are here · day ${row.dayInSeason}/10`, px + pw - 40, y + 42, 14, PALETTE.ink, 'bold', 'right');
    y += 66;
  }
  const forecastLine = forecastText(state.day);
  text(ctx, `Forecast — ${forecastLine}`, px + 24, py + ph - 44, 14, '#3e8fb5', 'bold');
  text(ctx, 'C or Esc to close', px + 24, py + ph - 20, 14, '#6a5138');
}

export function drawWorld(ctx, state, time, hoverTile, mouse) {
  // Grass: no more checkerboard. Each 48px cell rolls its own shade
  // from a hash of its coordinates, so the lawn reads as a meadow —
  // varied greens, the odd tuft, the odd wildflower — and every load
  // of the farm looks exactly the same.
  const grassHash = (gx, gy) => {
    let h = (gx * 374761393 + gy * 668265263) ^ 0x5bf03635;
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967296;
  };
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let gy = 0; gy < 15; gy++) {
    for (let gx = 0; gx < 27; gx++) {
      const r = grassHash(gx, gy);
      const x = gx * 48, y = gy * 48;
      if (r < 0.16) {
        ctx.fillStyle = PALETTE.grassDark;
        ctx.fillRect(x, y, 48, 48);
      } else if (r < 0.24) {
        ctx.fillStyle = PALETTE.grassLight;
        ctx.fillRect(x, y, 48, 48);
      }
      if (r > 0.86 && r < 0.94) {
        // A tuft of grass: three short strokes.
        ctx.strokeStyle = '#5a8f3a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 14, y + 30); ctx.lineTo(x + 12, y + 20);
        ctx.moveTo(x + 22, y + 32); ctx.lineTo(x + 22, y + 20);
        ctx.moveTo(x + 30, y + 30); ctx.lineTo(x + 32, y + 20);
        ctx.stroke();
      } else if (r >= 0.97) {
        // A wildflower: a pink dot with a white heart.
        ctx.fillStyle = '#f2a0c0';
        ctx.beginPath(); ctx.arc(x + 24, y + 24, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x + 24, y + 24, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Drifting cloud shadows.
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 9 + i * 430) % 1500) - 110;
    ctx.beginPath(); ctx.ellipse(cx, 150 + i * 170, 150, 44, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Dirt path from the farmhouse to the field and the market: a chain of
  // overlapping discs instead of a sharp rectangle, so the edges wander
  // like a worn path — with a pebble here and there.
  const pathDisc = (x, y) => {
    ctx.fillStyle = PALETTE.path;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  };
  for (let x = 150; x <= 1050; x += 18) pathDisc(x, 163);
  for (let y = 163; y <= 480; y += 18) pathDisc(863, y);
  for (let i = 0; i < 14; i++) {
    const px = 170 + grassHash(i, 3) * 860;
    const py = 150 + grassHash(i, 11) * 26;
    ctx.fillStyle = '#b89a68';
    ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Season tint on the grass edges.
  const season = seasonOf(state.day);
  if (season === 'Autumn') {
    ctx.fillStyle = 'rgba(224,138,60,0.10)';
    ctx.fillRect(0, 56, VIEW_W, VIEW_H - 120);
  } else if (season === 'Winter') {
    ctx.fillStyle = 'rgba(220,235,245,0.18)';
    ctx.fillRect(0, 56, VIEW_W, VIEW_H - 120);
  }

  // Buildings and nature. The stall and the board sit low enough that
  // the goal chip (y 64..94) never clips their signs — v3 parked the
  // stall at y=130 and its MARKET sign ran under the chip.
  drawFarmhouse(ctx, 110, 120);
  drawMarketStall(ctx, 1130, 152);
  drawNoticeBoard(ctx, 1010, 150, ordersLeft(state));
  drawCoop(ctx, 1100, 330);
  drawPond(ctx, 1100, 590, 150, 66, time);
  drawPastureFence(ctx);
  // The farm sign stands on the grass between the farmhouse and the
  // pasture — clear of the north field, which covers its old spot.
  drawFarmSign(ctx, 150, 240);
  // The preserving shed by the pond path, with its sign saying what is
  // cooking, what is ready, or how to start a batch.
  drawPreserveShed(ctx, SHED.x, SHED.y, state, time);
  regions.shed = { x: SHED.x - 54, y: SHED.y - 54, w: 108, h: 104 };
  const shedLine = shedStatusText(state);
  ctx.font = 'bold 12px sans-serif';
  const shedW = Math.min(320, ctx.measureText(shedLine).width + 20);
  ctx.fillStyle = 'rgba(58,42,26,0.9)';
  // The label floats above the shed's own sign, never over it.
  roundRect(ctx, SHED.x - shedW / 2, SHED.y - 94, shedW, 20, 8);
  ctx.fill();
  text(ctx, shedLine, SHED.x, SHED.y - 83, 12, '#fff7e0', 'bold', 'center');
  for (const d of state.decor) {
    if (d.kind === 'tree') drawTree(ctx, d.x, d.y, season);
    else if (d.kind === 'flower') {
      ctx.fillStyle = '#f2a0c0';
      ctx.beginPath(); ctx.arc(d.x, d.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (d.kind === 'rock') {
      ctx.fillStyle = '#9aa0a8';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#5a8f3a';
      ctx.beginPath(); ctx.arc(d.x, d.y, 9, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Butterflies in warm seasons.
  if (season === 'Spring' || season === 'Summer') {
    for (const b of state.butterflies) drawButterfly(ctx, b, time);
  }

  // Fields.
  if (state.northUnlocked) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    roundRect(ctx, NORTH_X - 8, NORTH_Y - 8, NORTH_COLS * TILE + 16, NORTH_ROWS * TILE + 16, 10);
    ctx.fill();
    drawField(ctx, state, state.north, NORTH_COLS, NORTH_ROWS, NORTH_X, NORTH_Y, time, hoverTile);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    roundRect(ctx, NORTH_X - 8, NORTH_Y - 8, NORTH_COLS * TILE + 16, NORTH_ROWS * TILE + 16, 10);
    ctx.fill();
    text(ctx, 'North Field — buy it at the market', NORTH_X + 8, NORTH_Y + NORTH_ROWS * TILE / 2, 15, '#fff7e0', 'bold');
  }
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  roundRect(ctx, FIELD_X - 8, FIELD_Y - 8, FIELD_COLS * TILE + 16, FIELD_ROWS * TILE + 16, 10);
  ctx.fill();
  drawField(ctx, state, state.soil, FIELD_COLS, FIELD_ROWS, FIELD_X, FIELD_Y, time, hoverTile);
  // The scarecrow guards the field's bottom-right corner, standing in
  // front of the crop it watches over.
  drawScarecrow(ctx, SCARECROW.x, SCARECROW.y, time);

  // Eggs, hens, sheep and cows.
  for (const egg of state.eggsOnGround) drawEgg(ctx, egg.x, egg.y);
  for (const hen of state.henSpots) drawHen(ctx, hen, time);
  for (const sheep of state.sheep) drawSheep(ctx, sheep, time);
  for (const cow of state.cows) drawCow(ctx, cow, time);

  // Watering particles — blue for water, fruit-coloured for harvest.
  for (const p of state.particles) {
    ctx.fillStyle = p.color || `rgba(120,190,240,${Math.max(0, p.life)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
  }

  drawFarmer(ctx, state.player, time);
  drawFishing(ctx, state, time);

  // Winter snow: soft flakes drifting down over the farm.
  if (season === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 36; i++) {
      const fx = (i * 137 + time * 7) % 1280;
      const fy = 56 + ((time * 14 + i * 97) % 600);
      ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Rain, storm and golden hour sit over the world, under the panels.
  if (state.weather === 'rain' || state.weather === 'storm') drawRain(ctx, state, time);
  if (state.atmosphere === 'dusk') drawDusk(ctx, state);

  // Sleep prompt near the farmhouse door.
  const p = state.player;
  if (Math.abs(p.x - 110) < 80 && Math.abs(p.y - 130) < 80) {
    ctx.fillStyle = 'rgba(58,42,26,0.9)';
    roundRect(ctx, 60, 170, 190, 30, 8);
    ctx.fill();
    text(ctx, 'Press N to sleep', 155, 186, 14, '#fff7e0', 'bold', 'center');
  }
  // Livestock hint near the player.
  const hint = livestockHint(state);
  if (hint) {
    ctx.fillStyle = 'rgba(58,42,26,0.9)';
    roundRect(ctx, p.x - 110, p.y - 66, 220, 28, 8);
    ctx.fill();
    text(ctx, hint, p.x, p.y - 51, 13, '#fff7e0', 'bold', 'center');
  }

  drawFloaters(ctx, state);
  drawTopBar(ctx, state);
  drawInventoryBar(ctx, state);
  drawGoalChip(ctx, state);
  if (tutorialActive(state)) drawTutorialBox(ctx, state);
  drawHelpLine(ctx, state);
  drawToast(ctx, state);
  if (state.shopOpen) drawShopPanel(ctx, state);
  if (state.ordersOpen) drawOrdersPanel(ctx, state);
  if (state.calendarOpen) drawCalendarPanel(ctx, state);
  if (state.endingOpen) drawEnding(ctx, state);
  void mouse;
}
