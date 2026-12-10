// Sunnybrook Farm — how each crop looks at each stage of its life.
// Four visibly different stages per crop, all drawn in code: a sprout,
// young leaves, a full bush, and the fruiting plant ready to pick.
// Each crop fruits in its own shape and colour, so a ready row reads
// at a glance from across the farm.

import { CROPS } from './config.js';
import { cropStage } from './state.js';

function drawFruitShape(ctx, crop, cx, top, sway) {
  ctx.fillStyle = crop.fruit;
  if (crop.shape === 'kernels') {
    // Goldcorn: three golden kernels on the crown.
    for (const [fx, fy, fr] of [[-8, -14, 5], [6, -18, 5], [0, -8, 5]]) {
      ctx.beginPath(); ctx.arc(cx + sway + fx, top + fy + 8, fr, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'melon') {
    // Sunmelon: one big striped melon hanging low.
    ctx.beginPath(); ctx.ellipse(cx + sway, top + 2, 13, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + sway, top + 2, 8, 0, Math.PI * 2); ctx.stroke();
  } else if (crop.shape === 'pumpkin') {
    // Pumpking: a squat orange pumpkin with ridges.
    ctx.beginPath(); ctx.ellipse(cx + sway, top + 4, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85a10';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx + sway - 5, top - 5); ctx.lineTo(cx + sway - 5, top + 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + sway + 5, top - 5); ctx.lineTo(cx + sway + 5, top + 13); ctx.stroke();
  } else if (crop.shape === 'berry') {
    // Azureberry: a cluster of small berries.
    for (const [fx, fy, fr] of [[-8, -14, 4], [6, -18, 4], [0, -8, 4], [-2, -22, 4]]) {
      ctx.beginPath(); ctx.arc(cx + sway + fx, top + fy + 8, fr, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'carrot') {
    // Frostcarrot: orange shoulders poking out of the soil.
    for (const [fx, fr] of [[-6, 5], [5, 5], [0, 6]]) {
      ctx.beginPath(); ctx.arc(cx + sway + fx, top + 26, fr, 0, Math.PI); ctx.fill();
    }
  } else if (crop.shape === 'pod') {
    // Springpea: two green pods hanging from the stem.
    ctx.save();
    ctx.translate(cx + sway - 6, top + 2);
    ctx.rotate(0.3);
    ctx.beginPath(); ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(cx + sway + 7, top + 6);
    ctx.rotate(-0.3);
    ctx.beginPath(); ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (crop.shape === 'bean') {
    // Moonbean: pale glowing beans along the vine.
    for (const [fx, fy, fr] of [[-7, -12, 4], [7, -16, 4], [0, -6, 4]]) {
      ctx.beginPath(); ctx.arc(cx + sway + fx, top + fy + 8, fr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(cx + sway, top - 8, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    // Rubytom and friends: round fruit in threes.
    for (const [fx, fy, fr] of [[-9, -12, 6], [7, -16, 6], [0, -6, 6]]) {
      ctx.beginPath(); ctx.arc(cx + sway + fx, top + fy + 8, fr, 0, Math.PI * 2); ctx.fill();
    }
  }
  // A little shine on the fruit so it catches the eye.
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.arc(cx + sway - 3, top - 10, 2, 0, Math.PI * 2); ctx.fill();
}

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

  // Stage 3: fruiting — the crop's own shape and colour, plus a soft
  // glow ring so a ready crop reads at a glance from across the farm.
  ctx.beginPath();
  ctx.arc(cx + sway, ground - height - 4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + sway - 10, ground - height + 3, 9, 0, Math.PI * 2);
  ctx.arc(cx + sway + 10, ground - height + 3, 9, 0, Math.PI * 2);
  ctx.fill();
  drawFruitShape(ctx, crop, cx, ground - height, sway);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, ground - height, 24 + Math.sin(time * 3) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}
