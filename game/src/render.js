// Sunnybrook Farm — rendering: the farm, the farmer, the animals and
// every panel. The HUD is drawn big and high-contrast on purpose: the
// day, the season, the coins and the inventory must read at a glance,
// even when the screenshot is shrunk to a contact sheet.

import {
  CROPS, CROP_ORDER, FIELD_COLS, FIELD_ROWS, FIELD_X, FIELD_Y,
  NORTH_COLS, NORTH_ROWS, NORTH_X, NORTH_Y, PALETTE, TILE,
  TOOL_ORDER, TOOLS, UPGRADES, VIEW_W, VIEW_H,
} from './config.js';
import { seasonOf, seasonDayOf } from './state.js';
import { seasonLabel, dayLabel, calendarRows, seasonColor } from './calendar.js';
import { drawCrop } from './crops.js';
import { drawHen, drawEgg } from './animals.js';
import {
  drawFarmer, drawFarmhouse, drawMarketStall, drawCoop,
  drawTree, drawPond, drawSprinkler,
} from './sprites.js';
import { shopRows } from './shop.js';

// Clickable regions from the last frame; main.js reads these after render.
export const regions = { tools: [], seeds: [], shop: [], buttons: {}, tiles: [] };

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
  // Energy bar.
  text(ctx, 'Energy', 640, 20, 14, '#6a5138');
  ctx.fillStyle = '#e0d4b8';
  roundRect(ctx, 640, 28, 180, 16, 8);
  ctx.fill();
  ctx.fillStyle = state.energy > 30 ? '#7ec850' : '#e05a4e';
  roundRect(ctx, 640, 28, Math.max(16, 180 * (state.energy / 100)), 16, 8);
  ctx.fill();
  text(ctx, `${state.energy}`, 830, 36, 15, PALETTE.ink, 'bold');
  // Buttons on the right.
  const buttons = [
    ['shop', 'Market (B)', 868, 100],
    ['calendar', 'Calendar (C)', 976, 100],
    ['sleep', 'Sleep (N)', 1084, 100],
    ['mute', state.muted ? 'Muted (M)' : 'Sound (M)', 1192, 76],
  ];
  regions.buttons = {};
  for (const [id, label, x, w] of buttons) {
    ctx.fillStyle = id === 'sleep' ? '#4a7fc0' : '#fff7e0';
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
    x += 60;
  }
  // Seed picker.
  regions.seeds = [];
  text(ctx, 'Seeds:', x + 8, y + 32, 15, '#6a5138', 'bold');
  x += 62;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const picked = state.seedPick === cropId;
    ctx.fillStyle = picked ? '#d8ecff' : '#fffdf4';
    ctx.strokeStyle = picked ? '#4a7fc0' : '#c9b896';
    ctx.lineWidth = picked ? 3 : 2;
    roundRect(ctx, x, y + 10, 96, 44, 9);
    ctx.fill();
    ctx.stroke();
    seedIcon(ctx, cropId, x + 16, y + 32);
    text(ctx, crop.name, x + 30, y + 24, 13, PALETTE.ink, 'bold');
    text(ctx, `x${state.seeds[cropId] || 0}`, x + 30, y + 42, 13, '#6a5138');
    regions.seeds.push({ id: cropId, x, y: y + 10, w: 96, h: 44 });
    x += 104;
  }
  // Harvest and eggs.
  x += 10;
  text(ctx, 'Harvest:', x, y + 32, 15, '#6a5138', 'bold');
  x += 74;
  for (const cropId of CROP_ORDER) {
    seedIcon(ctx, cropId, x + 10, y + 32);
    text(ctx, `x${state.harvest[cropId] || 0}`, x + 22, y + 32, 15, PALETTE.ink, 'bold');
    x += 62;
  }
  ctx.fillStyle = '#fff8e2';
  ctx.beginPath(); ctx.ellipse(x + 10, y + 32, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, `Eggs x${state.eggs}`, x + 24, y + 32, 15, PALETTE.ink, 'bold');
}

function drawHelpLine(ctx, state) {
  if (!state.helpOpen) return;
  const lines = [
    'WASD / arrows: walk   ·   Click a tile: use tool   ·   Space: use tool ahead',
    '1-4: tools   ·   Q: next seed   ·   B: market   ·   C: calendar   ·   N: sleep   ·   E: pick up eggs',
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

function drawShopPanel(ctx, state) {
  const rows = shopRows(state);
  const panelW = 640;
  const panelH = 66 + rows.length * 40;
  const px = (VIEW_W - panelW) / 2;
  const py = 96;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.hud;
  roundRect(ctx, px, py, panelW, panelH, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'Sunnybrook Market', px + 24, py + 30, 24, PALETTE.ink, 'bold');
  coinIcon(ctx, px + panelW - 110, py + 30, 12);
  text(ctx, `${state.coins}`, px + panelW - 92, py + 30, 22, PALETTE.ink, 'bold');
  text(ctx, 'Click a row to buy or sell · B or Esc to close', px + 24, py + 56, 14, '#6a5138');
  regions.shop = [];
  let y = py + 70;
  for (const row of rows) {
    ctx.fillStyle = '#fffdf4';
    roundRect(ctx, px + 14, y, panelW - 28, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#e0d4b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, row.label, px + 28, y + 11, 15, PALETTE.ink, 'bold');
    text(ctx, row.detail, px + 28, y + 25, 12, '#6a5138');
    const action = row.kind === 'seed' ? 'Buy 1' : row.kind === 'sell' ? 'Sell all' : row.kind === 'eggs' ? 'Sell all' : 'Buy';
    ctx.fillStyle = '#4a7fc0';
    roundRect(ctx, px + panelW - 96, y + 4, 82, 26, 8);
    ctx.fill();
    text(ctx, action, px + panelW - 55, y + 18, 13, '#fff', 'bold', 'center');
    text(ctx, row.owned !== '' && row.owned !== undefined ? `have ${row.owned}` : '', px + panelW - 110, y + 18, 12, '#6a5138', 'bold', 'right');
    regions.shop.push({ row, x: px + 14, y, w: panelW - 28, h: 34 });
    y += 40;
  }
}

function drawCalendarPanel(ctx, state) {
  const rows = calendarRows(state.day);
  const px = 330, py = 120, pw = 620, ph = 380;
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
    if (row.current) text(ctx, `You are here · day ${row.dayInSeason}/10`, px + pw - 40, y + 28, 14, PALETTE.ink, 'bold', 'right');
    y += 66;
  }
  text(ctx, 'C or Esc to close', px + 24, py + ph - 22, 14, '#6a5138');
}

export function drawWorld(ctx, state, time, hoverTile, mouse) {
  // Grass.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.grassDark;
  for (let gy = 0; gy < 15; gy++) {
    for (let gx = 0; gx < 27; gx++) {
      if ((gx + gy) % 2 === 0) ctx.fillRect(gx * 48, gy * 48, 48, 48);
    }
  }
  // Dirt path from the farmhouse to the field and the market.
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(150, 150, 900, 26);
  ctx.fillRect(850, 150, 26, 330);
  // Season tint on the grass edges.
  const season = seasonOf(state.day);
  if (season === 'Autumn') {
    ctx.fillStyle = 'rgba(224,138,60,0.10)';
    ctx.fillRect(0, 56, VIEW_W, VIEW_H - 120);
  } else if (season === 'Winter') {
    ctx.fillStyle = 'rgba(220,235,245,0.18)';
    ctx.fillRect(0, 56, VIEW_W, VIEW_H - 120);
  }

  // Buildings and nature.
  drawFarmhouse(ctx, 110, 120);
  drawMarketStall(ctx, 1130, 130);
  drawCoop(ctx, 1100, 330);
  drawPond(ctx, 1100, 590, 150, 66, time);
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

  // Eggs and hens.
  for (const egg of state.eggsOnGround) drawEgg(ctx, egg.x, egg.y);
  for (const hen of state.henSpots) drawHen(ctx, hen, time);

  // Watering particles.
  for (const p of state.particles) {
    ctx.fillStyle = `rgba(120,190,240,${Math.max(0, p.life)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
  }

  drawFarmer(ctx, state.player, time);

  // Sleep prompt near the farmhouse door.
  const p = state.player;
  if (Math.abs(p.x - 110) < 80 && Math.abs(p.y - 130) < 80) {
    ctx.fillStyle = 'rgba(58,42,26,0.9)';
    roundRect(ctx, 60, 170, 190, 30, 8);
    ctx.fill();
    text(ctx, 'Press N to sleep', 155, 186, 14, '#fff7e0', 'bold', 'center');
  }

  drawTopBar(ctx, state);
  drawInventoryBar(ctx, state);
  drawHelpLine(ctx, state);
  drawToast(ctx, state);
  if (state.shopOpen) drawShopPanel(ctx, state);
  if (state.calendarOpen) drawCalendarPanel(ctx, state);
  void mouse;
}
