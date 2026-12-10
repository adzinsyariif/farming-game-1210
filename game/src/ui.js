// Sunnybrook Farm — clicks: HUD buttons, tool slots, seed picker, shop
// rows, and using a tool on a soil tile. One function per click target
// so the main loop stays a thin switchboard.

import {
  FIELD_COLS, FIELD_ROWS, FIELD_X, FIELD_Y, NORTH_COLS, NORTH_ROWS,
  NORTH_X, NORTH_Y, TILE,
} from './config.js';
import { tileAt, say } from './state.js';
import { harvest, plant, till, water } from './farm.js';
import { buySeed, sellAll, sellEggs, buyUpgrade } from './shop.js';
import { playSound } from './audio.js';
import { regions } from './render.js';

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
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
  } else if (state.tool === 'harvest') { ok = harvest(state, tile); if (ok) playSound('harvest'); }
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
  for (const region of regions.shop) {
    if (!inside(region, x, y)) continue;
    const row = region.row;
    if (row.kind === 'seed') {
      if (buySeed(state, row.id, 1)) { playSound('coin'); say(state, `Bought 1 ${row.label}.`); }
      else playSound('error');
    } else if (row.kind === 'sell') {
      const gain = sellAll(state, row.id);
      if (gain > 0) { playSound('coin'); say(state, `Sold for ${gain}c.`); }
      else playSound('error');
    } else if (row.kind === 'eggs') {
      const gain = sellEggs(state);
      if (gain > 0) { playSound('coin'); say(state, `Sold eggs for ${gain}c.`); }
      else playSound('error');
    } else if (row.kind === 'upgrade') {
      if (buyUpgrade(state, row.id)) { playSound('coin'); say(state, `${row.label} is yours.`); }
      else playSound('error');
    }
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
  if (state.calendarOpen) { state.calendarOpen = false; return; }

  for (const [id, r] of Object.entries(regions.buttons)) {
    if (inside(r, x, y)) {
      if (id === 'shop') state.shopOpen = true;
      if (id === 'calendar') state.calendarOpen = true;
      if (id === 'sleep') state.wantSleep = true;
      if (id === 'mute') { state.muted = !state.muted; }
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
  // A click on a soil tile uses the equipped tool there.
  const hit = tileFromPoint(state, x, y);
  if (hit) useToolOnTile(state, hit);
}
