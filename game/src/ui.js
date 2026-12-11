// Sunnybrook Farm — clicks: HUD buttons, tool slots, seed picker, shop
// tabs and rows, the orders board, and using a tool on a soil tile.
// One function per click target so the main loop stays a thin switchboard.

import {
  FIELD_COLS, FIELD_ROWS, FIELD_X, FIELD_Y, NORTH_COLS, NORTH_ROWS,
  NORTH_X, NORTH_Y, TILE, CROPS,
} from './config.js';
import { tileAt, say } from './state.js';
import { harvest, plant, till, water } from './farm.js';
import { buySeed, sellCrop, sellProduce, sellFish, buyUpgrade } from './shop.js';
import { sellJars, startPreserving } from './processing.js';
import { deliverOrder } from './orders.js';
import { reelFishing, POND } from './fishing.js';
import { playSound } from './audio.js';
import { regions } from './render.js';

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// True when a click lands on the pond's ellipse.
function isPondClick(x, y) {
  return ((x - POND.x) / POND.rx) ** 2 + ((y - POND.y) / POND.ry) ** 2 <= 1;
}

export function tileFromPoint(state, x, y) {
  const fields = [
    { field: 'main', fx: FIELD_X, fy: FIELD_Y, cols: FIELD_COLS, rows: FIELD_ROWS },
    { field: 'north', fx: NORTH_X, fy: NORTH_Y, cols: NORTH_COLS, rows: NORTH_ROWS },
  ];
  for (const f of fields) {
    if (f.field === 'north' && !state.northUnlocked) continue;
    const col = Math.floor((x - f.fx) / TILE);
    const row = Math.floor((y - f.fy) / TILE);
    if (col >= 0 && col < f.cols && row >= 0 && row < f.rows) {
      return { field: f.field, col, row, tile: tileAt(state, col, row, f.field) };
    }
  }
  return null;
}

export function useToolOnTile(state, hit) {
  const p = state.player;
  const cx = (hit.field === 'north' ? NORTH_X : FIELD_X) + hit.col * TILE + TILE / 2;
  const cy = (hit.field === 'north' ? NORTH_Y : FIELD_Y) + hit.row * TILE + TILE / 2;
  if (Math.hypot(cx - p.x, cy - p.y) > TILE * 3.2) {
    say(state, 'Too far — walk closer to that tile.');
    playSound('error');
    return false;
  }
  const tile = hit.tile;
  let ok = false;
  if (state.tool === 'hoe') { ok = till(state, tile); if (ok) playSound('till'); }
  else if (state.tool === 'plant') { ok = plant(state, tile); if (ok) playSound('plant'); }
  else if (state.tool === 'water') {
    ok = water(state, tile);
    if (ok) {
      playSound('water');
      for (let i = 0; i < 10; i++) {
        state.particles.push({
          x: cx + (Math.random() - 0.5) * 30, y: cy - 20,
          vx: (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 40, life: 1,
        });
      }
    }
  } else if (state.tool === 'harvest') {
    const cropId = tile.crop;
    ok = harvest(state, tile);
    if (ok) {
      playSound('harvest');
      // A burst of fruit-coloured leaves where the crop came out.
      const color = cropId ? CROPS[cropId].fruit : '#7ec850';
      for (let i = 0; i < 8; i++) {
        state.particles.push({
          x: cx + (Math.random() - 0.5) * 24, y: cy - 10,
          vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 40,
          life: 0.9, color,
        });
      }
    }
  }
  if (ok) {
    p.face = cx >= p.x ? 1 : -1;
    p.swing = 1;
    p.swingTool = state.tool;
  }
  return ok;
}

export function useToolAhead(state) {
  const p = state.player;
  const px = p.x + p.face * (TILE * 0.9);
  const py = p.y + 14;
  const hit = tileFromPoint(state, px, py);
  if (!hit) { say(state, 'No soil in front of you.'); return false; }
  return useToolOnTile(state, hit);
}

export function handleShopClick(state, x, y) {
  for (const tab of regions.shopTabs) {
    if (!inside(tab, x, y)) continue;
    state.shopTab = tab.id;
    playSound('click');
    return true;
  }
  for (const region of regions.shop) {
    if (!inside(region, x, y)) continue;
    const row = region.row;
    if (row.kind === 'seed') {
      if (buySeed(state, row.id, 1)) { playSound('coin'); say(state, `Bought 1 ${row.label}.`); }
      else playSound('error');
    } else if (row.kind === 'sell') {
      const gain = sellCrop(state, row.id);
      if (gain > 0) { playSound('coin'); say(state, `Sold for ${gain}c.`); }
      else playSound('error');
    } else if (row.kind === 'produce') {
      const gain = sellProduce(state, row.id);
      if (gain > 0) { playSound('coin'); say(state, `Sold for ${gain}c.`); }
      else playSound('error');
    } else if (row.kind === 'fish') {
      const gain = sellFish(state, row.id);
      if (gain > 0) { playSound('coin'); say(state, `Sold for ${gain}c.`); }
      else playSound('error');
    } else if (row.kind === 'jar') {
      const gain = sellJars(state, row.id);
      if (gain > 0) { playSound('coin'); say(state, `Sold preserves for ${gain}c.`); }
      else playSound('error');
    } else if (row.kind === 'upgrade') {
      if (buyUpgrade(state, row.id)) { playSound('coin'); say(state, `${row.label} is yours.`); }
      else playSound('error');
    }
    return true;
  }
  return false;
}

export function handleOrdersClick(state, x, y) {
  for (const region of regions.orders) {
    if (!inside(region, x, y)) continue;
    if (deliverOrder(state, region.order.id)) playSound('order');
    else playSound('error');
    return true;
  }
  return false;
}

export function handleClick(state, x, y) {
  // Panels eat clicks first.
  if (state.shopOpen) {
    if (handleShopClick(state, x, y)) return;
    state.shopOpen = false;
    return;
  }
  if (state.ordersOpen) {
    if (handleOrdersClick(state, x, y)) return;
    state.ordersOpen = false;
    return;
  }
  if (state.calendarOpen) { state.calendarOpen = false; return; }

  for (const [id, r] of Object.entries(regions.buttons)) {
    if (inside(r, x, y)) {
      if (id === 'shop') { state.shopOpen = true; state.ordersOpen = false; state.calendarOpen = false; }
      if (id === 'orders') { state.ordersOpen = true; state.shopOpen = false; state.calendarOpen = false; }
      if (id === 'calendar') { state.calendarOpen = true; state.shopOpen = false; state.ordersOpen = false; }
      if (id === 'sleep') state.wantSleep = true;
      playSound('click');
      return;
    }
  }
  for (const tool of regions.tools) {
    if (inside(tool, x, y)) { state.tool = tool.id; playSound('click'); return; }
  }
  for (const seed of regions.seeds) {
    if (inside(seed, x, y)) {
      state.seedPick = seed.id;
      state.tool = 'plant';
      playSound('click');
      return;
    }
  }
  // A click on the preserving shed starts a batch from the harvest the
  // farmer holds most of — three of one crop in, two jars out tomorrow.
  if (regions.shed && inside(regions.shed, x, y)) {
    if (startPreserving(state)) playSound('plant');
    else playSound('error');
    return;
  }
  // A click on the pond casts (or reels in) the fishing line, when the
  // farmer is standing on the bank.
  if (isPondClick(x, y)) {
    if (reelFishing(state)) playSound('coin');
    else if (state.fishing.active) playSound('water');
    else playSound('error');
    return;
  }
  // A click on a soil tile uses the equipped tool there.
  const hit = tileFromPoint(state, x, y);
  if (hit) useToolOnTile(state, hit);
}
