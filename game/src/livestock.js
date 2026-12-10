// Sunnybrook Farm — the pasture livestock: sheep and cows.
// Sheep wander the fenced pasture and grow their wool back over two
// sleeps; a cow stands calm and fills up with milk every morning.
// Walk up close and press E to shear a woolly sheep or milk a cow.

import { COST, PASTURE } from './config.js';
import { makeRng, floatCoins } from './state.js';
import { spendEnergy } from './farm.js';

const SHEEP_SPOTS = [
  { x: 90, y: 330 }, { x: 150, y: 380 }, { x: 200, y: 320 }, { x: 120, y: 430 },
];
const COW_SPOTS = [
  { x: 190, y: 430 }, { x: 80, y: 450 },
];

export function addSheep(state) {
  const spot = SHEEP_SPOTS[state.sheep.length % SHEEP_SPOTS.length];
  state.sheep.push({
    x: spot.x, y: spot.y, dx: 0, dy: 0, phase: 0,
    woolNights: 0, woolReady: false,
  });
}

export function addCow(state) {
  const spot = COW_SPOTS[state.cows.length % COW_SPOTS.length];
  state.cows.push({ x: spot.x, y: spot.y, phase: 0, milkReady: false });
}

export function tickLivestock(state, dt, time) {
  const rng = makeRng(Math.floor(time * 1000) + 21);
  for (const sheep of state.sheep) {
    sheep.phase += dt;
    if (sheep.phase > 3.2) {
      sheep.phase = 0;
      sheep.dx = (rng() - 0.5) * 26;
      sheep.dy = (rng() - 0.5) * 18;
    }
    sheep.x += sheep.dx * dt;
    sheep.y += sheep.dy * dt;
    sheep.x = Math.max(PASTURE.x + 16, Math.min(PASTURE.x + PASTURE.w - 16, sheep.x));
    sheep.y = Math.max(PASTURE.y + 16, Math.min(PASTURE.y + PASTURE.h - 16, sheep.y));
  }
  for (const cow of state.cows) cow.phase += dt;
}

// Shear the nearest woolly sheep, or milk the nearest full cow.
// Returns what was collected: 'wool', 'milk', or '' when nothing is ready.
export function collectLivestock(state) {
  const p = state.player;
  for (const sheep of state.sheep) {
    if (!sheep.woolReady) continue;
    if (Math.hypot(sheep.x - p.x, sheep.y - p.y) > 44) continue;
    if (!spendEnergy(state, COST.shear)) return '';
    sheep.woolReady = false;
    sheep.woolNights = 0;
    state.wool += 1;
    state.stats.sheared += 1;
    floatCoins(state, sheep.x, sheep.y - 30, '+1 wool');
    return 'wool';
  }
  for (const cow of state.cows) {
    if (!cow.milkReady) continue;
    if (Math.hypot(cow.x - p.x, cow.y - p.y) > 48) continue;
    if (!spendEnergy(state, COST.milk)) return '';
    cow.milkReady = false;
    state.milk += 1;
    state.stats.milked += 1;
    floatCoins(state, cow.x, cow.y - 34, '+1 milk');
    return 'milk';
  }
  return '';
}

// A hint line for the nearest animal the player could collect from.
export function livestockHint(state) {
  const p = state.player;
  for (const sheep of state.sheep) {
    if (sheep.woolReady && Math.hypot(sheep.x - p.x, sheep.y - p.y) < 60) {
      return 'Press E to shear this sheep';
    }
  }
  for (const cow of state.cows) {
    if (cow.milkReady && Math.hypot(cow.x - p.x, cow.y - p.y) < 64) {
      return 'Press E to milk this cow';
    }
  }
  return '';
}

export function drawSheep(ctx, sheep, time) {
  const bob = Math.abs(Math.sin(time * 3 + sheep.x)) * 1.5;
  ctx.save();
  ctx.translate(sheep.x, sheep.y - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 8 + bob, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Woolly body — fluffy when the wool is ready, trim when just shorn.
  if (sheep.woolReady) {
    ctx.fillStyle = '#f7f3e8';
    for (const [ox, oy, r] of [[-9, -4, 8], [0, -8, 10], [9, -4, 8], [0, 0, 9]]) {
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e8dfc2';
    ctx.beginPath(); ctx.arc(-4, -12, 3, 0, Math.PI * 2); ctx.arc(5, -13, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#d8cfc0';
    ctx.beginPath(); ctx.ellipse(0, -3, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Head and legs.
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(13, -8, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath(); ctx.arc(13, -8, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-7, 4); ctx.lineTo(-7, 9);
  ctx.moveTo(7, 4); ctx.lineTo(7, 9);
  ctx.stroke();
  ctx.restore();
}

export function drawCow(ctx, cow, time) {
  const chew = Math.sin(time * 2 + cow.phase) > 0.4;
  ctx.save();
  ctx.translate(cow.x, cow.y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 10, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Body: cream with brown patches.
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath(); ctx.ellipse(0, -4, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.ellipse(-8, -8, 8, 6, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 2, 6, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  // Head, lowered when chewing.
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath(); ctx.arc(22, chew ? -2 : -12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b8c8';
  ctx.beginPath(); ctx.ellipse(26, chew ? 1 : -9, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  // Horns and ears.
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath(); ctx.arc(18, -19, 2.5, 0, Math.PI * 2); ctx.arc(26, -19, 2.5, 0, Math.PI * 2); ctx.fill();
  // Legs and udder.
  ctx.strokeStyle = '#d8cfc0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, 4); ctx.lineTo(-14, 10);
  ctx.moveTo(14, 4); ctx.lineTo(14, 10);
  ctx.stroke();
  if (cow.milkReady) {
    ctx.fillStyle = '#f2c9d8';
    ctx.beginPath(); ctx.ellipse(0, 8, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Tail.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-21, -6); ctx.lineTo(-26, 6); ctx.stroke();
  ctx.restore();
}
