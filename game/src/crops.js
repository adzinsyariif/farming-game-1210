// Sunnybrook Farm — how each crop looks at each stage of its life.
// Four visibly different stages per crop, all drawn in code: a sprout,
// young leaves, a full bush, and the fruiting plant ready to pick.

import { CROPS } from './config.js';
import { cropStage } from './state.js';

export function drawCrop(ctx, cropId, points, x, y, s, time) {
  const crop = CROPS[cropId];
  const stage = cropStage(cropId, points);
  const cx = x + s / 2;
  const ground = y + s - 4;
  ctx.lineCap = 'round';

  if (stage === 0) {
    // Sprout: two small leaves poking out of the soil.
    ctx.strokeStyle = crop.sprout;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, ground);
    ctx.quadraticCurveTo(cx - 6, ground - 8, cx - 10, ground - 12);
    ctx.moveTo(cx, ground);
    ctx.quadraticCurveTo(cx + 6, ground - 8, cx + 10, ground - 12);
    ctx.stroke();
    return;
  }

  // Stems for stages 1-3.
  const sway = Math.sin(time * 1.6 + x * 0.05) * (stage === 1 ? 1.5 : 1);
  const height = stage === 1 ? 16 : stage === 2 ? 26 : 32;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.quadraticCurveTo(cx + sway, ground - height / 2, cx + sway, ground - height);
  ctx.stroke();

  // Leaves along the stem, three sizes by stage.
  ctx.fillStyle = crop.leaf;
  const leafR = stage === 1 ? 6 : stage === 2 ? 9 : 11;
  const leafYs = [ground - height * 0.35, ground - height * 0.55, ground - height * 0.78];
  const leafXs = [-leafR, leafR * 0.9, 0];
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(cx + leafXs[i] + sway, leafYs[i], leafR, leafR * 0.55, leafXs[i] * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stage === 2) {
    // Full bush: a round leafy crown, no fruit yet.
    ctx.beginPath();
    ctx.arc(cx + sway, ground - height - 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + sway - 9, ground - height + 2, 9, 0, Math.PI * 2);
    ctx.arc(cx + sway + 9, ground - height + 2, 9, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Stage 3: fruiting — the crop's own colour, plus a soft glow ring
  // so a ready crop reads at a glance from across the farm.
  ctx.beginPath();
  ctx.arc(cx + sway, ground - height - 4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + sway - 10, ground - height + 3, 9, 0, Math.PI * 2);
  ctx.arc(cx + sway + 10, ground - height + 3, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  const fruits = cropId === 'goldcorn'
    ? [[-8, -14, 5], [6, -18, 5], [0, -8, 5]]
    : cropId === 'rubytom'
      ? [[-9, -12, 6], [7, -16, 6], [0, -6, 6]]
      : [[-8, -14, 4], [6, -18, 4], [0, -8, 4], [-2, -22, 4]];
  for (const [fx, fy, fr] of fruits) {
    ctx.beginPath();
    ctx.arc(cx + sway + fx, ground + fy, fr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(cx + sway + fx - 1.5, ground + fy - 1.5, fr * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, ground - height, 24 + Math.sin(time * 3) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}
