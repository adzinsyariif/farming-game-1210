// Sunnybrook Farm — the hens: they wander the coop yard, and every
// morning each one leaves a fresh egg on the ground to collect.

import { makeRng } from './state.js';

export function tickHens(state, dt, time) {
  const rng = makeRng(Math.floor(time * 1000) + 7);
  state.henSpots.forEach((hen, i) => {
    hen.phase += dt;
    if (hen.phase > 2.4) {
      hen.phase = 0;
      hen.dx = (rng() - 0.5) * 46;
      hen.dy = (rng() - 0.5) * 30;
    }
    hen.x += hen.dx * dt;
    hen.y += hen.dy * dt;
    hen.x = Math.max(1000, Math.min(1200, hen.x));
    hen.y = Math.max(280, Math.min(420, hen.y));
    hen.peck = Math.sin(time * 6 + i * 2) > 0.6;
  });
}

export function collectEggs(state) {
  const p = state.player;
  let got = 0;
  state.eggsOnGround = state.eggsOnGround.filter((egg) => {
    const near = Math.hypot(egg.x - p.x, egg.y - p.y) < 34;
    if (near) { got += 1; return false; }
    return true;
  });
  if (got > 0) {
    state.eggs += got;
    return got;
  }
  return 0;
}

export function drawHen(ctx, hen, time) {
  const bob = hen.peck ? 3 : Math.abs(Math.sin(time * 4 + hen.x)) * 2;
  ctx.save();
  ctx.translate(hen.x, hen.y - bob);
  // Body.
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath();
  ctx.arc(10, -11 + (hen.peck ? 5 : 0), 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Comb and beak.
  ctx.fillStyle = '#e0453a';
  ctx.beginPath();
  ctx.arc(9, -18 + (hen.peck ? 5 : 0), 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a230';
  ctx.beginPath();
  ctx.moveTo(16, -12 + (hen.peck ? 5 : 0));
  ctx.lineTo(22, -9 + (hen.peck ? 5 : 0));
  ctx.lineTo(16, -8 + (hen.peck ? 5 : 0));
  ctx.closePath();
  ctx.fill();
  // Tail feathers.
  ctx.strokeStyle = '#e8dfc2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, -4);
  ctx.lineTo(-18, -12);
  ctx.moveTo(-11, 0);
  ctx.lineTo(-19, -6);
  ctx.stroke();
  ctx.restore();
}

export function drawEgg(ctx, x, y) {
  ctx.fillStyle = '#fff8e2';
  ctx.beginPath();
  ctx.ellipse(x, y, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
