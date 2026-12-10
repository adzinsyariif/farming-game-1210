// Sunnybrook Farm — the farmer: walking the farm, facing a direction,
// and swinging whatever tool is in hand.

import { TILE, VIEW_W, VIEW_H } from './config.js';

export const PLAYER_SPEED = 210;

export function clampToFarm(player) {
  player.x = Math.max(24, Math.min(VIEW_W - 24, player.x));
  player.y = Math.max(30, Math.min(VIEW_H - 30, player.y));
}

export function movePlayer(player, dx, dy, dt) {
  if (dx === 0 && dy === 0) {
    player.moving = false;
    return;
  }
  const len = Math.hypot(dx, dy);
  player.x += (dx / len) * PLAYER_SPEED * dt;
  player.y += (dy / len) * PLAYER_SPEED * dt;
  player.face = dx !== 0 ? Math.sign(dx) : player.face;
  player.moving = true;
  player.walkPhase += dt * 10;
  clampToFarm(player);
}

// The soil tile in front of the farmer, for the Space key.
export function tileInFront(player, fieldX, fieldY, cols, rows) {
  const px = player.x + player.face * (TILE * 0.9);
  const py = player.y + 14;
  const col = Math.floor((px - fieldX) / TILE);
  const row = Math.floor((py - fieldY) / TILE);
  if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
  return { col, row };
}

export function startSwing(player, tool) {
  player.swing = 1;
  player.swingTool = tool;
}

export function tickSwing(player, dt) {
  if (player.swing > 0) player.swing = Math.max(0, player.swing - dt * 3.2);
}
