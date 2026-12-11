// Sunnybrook Farm — the drawn world: the farmer and their tools, the
// farmhouse, the market stall, the coop, the pasture fence, trees and
// the pond. All art is shapes on the canvas; no image files anywhere.

import { PALETTE, PASTURE } from './config.js';

export function drawFarmer(ctx, player, time) {
  const { x, y, face, moving, walkPhase, swing, swingTool } = player;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 2 : Math.sin(time * 2) * 0.8;
  ctx.save();
  ctx.translate(x, y - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 8 + bob, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  const step = moving ? Math.sin(walkPhase) * 4 : 0;
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -6); ctx.lineTo(-4 + step, 8);
  ctx.moveTo(4, -6); ctx.lineTo(4 - step, 8);
  ctx.stroke();
  // Body: blue overalls over a cream shirt.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-9, -22, 18, 12);
  ctx.fillStyle = '#4a7fc0';
  ctx.fillRect(-9, -14, 18, 10);
  ctx.fillStyle = '#3a6aa8';
  ctx.fillRect(-9, -14, 4, 10);
  ctx.fillRect(5, -14, 4, 10);
  // Arms: the front arm swings the tool.
  const armAngle = swing > 0 ? -1.1 + (1 - swing) * 1.4 : -0.3;
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(face * 8, -18);
  ctx.lineTo(face * 16, -18 + Math.sin(armAngle) * 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-face * 8, -18);
  ctx.lineTo(-face * 14, -8);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -28, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c86a';
  ctx.beginPath();
  ctx.ellipse(0, -32, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8b45a';
  ctx.beginPath();
  ctx.arc(0, -34, 7, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(face * 3, -29, 1.2, 0, Math.PI * 2);
  ctx.arc(face * 3, -25, 1, 0, Math.PI * 2);
  ctx.fill();
  // The tool in hand.
  drawToolInHand(ctx, swingTool || 'hoe', face, swing);
  ctx.restore();
}

export function drawToolInHand(ctx, tool, face, swing) {
  const lift = swing > 0 ? (1 - swing) * -14 : 0;
  const hx = face * 18;
  const hy = -14 + lift;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(face * (swing > 0 ? -0.9 + (1 - swing) * 1.8 : -0.5));
  if (tool === 'hoe') {
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(9, -11); ctx.lineTo(7, -6); ctx.lineTo(0, -10); ctx.closePath(); ctx.fill();
  } else if (tool === 'water') {
    ctx.fillStyle = '#5fb3d9';
    ctx.beginPath(); ctx.roundRect(-7, -8, 14, 12, 3); ctx.fill();
    ctx.strokeStyle = '#3e8fb5';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(-14, -12); ctx.stroke();
    ctx.beginPath(); ctx.arc(-2, -10, 4, Math.PI, 0); ctx.stroke();
  } else if (tool === 'plant') {
    ctx.fillStyle = '#f2e2b8';
    ctx.beginPath(); ctx.roundRect(-6, -6, 12, 10, 3); ctx.fill();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath(); ctx.arc(-2, -8, 3, 0, Math.PI * 2); ctx.arc(3, -9, 3, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'rod') {
    // A fishing rod: a long slim pole with a line dropping to the water.
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(10, -20); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(10, -20); ctx.lineTo(14, -6); ctx.stroke();
    ctx.fillStyle = '#e05a4e';
    ctx.beginPath(); ctx.arc(14, -5, 2.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // Harvest hands: a little woven basket.
    ctx.fillStyle = '#b98a4a';
    ctx.beginPath(); ctx.roundRect(-8, -4, 16, 10, 3); ctx.fill();
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmhouse(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 46, 62, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Walls.
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(-52, -6, 104, 52);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.strokeRect(-52, -6, 104, 52);
  // Roof.
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(-60, -6); ctx.lineTo(0, -42); ctx.lineTo(60, -6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a84a30';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Chimney with a lazy smoke curl.
  ctx.fillStyle = '#b08a6a';
  ctx.fillRect(30, -38, 12, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(36, -44, 5, 0, Math.PI * 2); ctx.arc(40, -52, 6, 0, Math.PI * 2); ctx.fill();
  // Door and windows.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-10, 12, 20, 34);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.arc(6, 29, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#bfe3f2';
  ctx.fillRect(-42, 6, 18, 16);
  ctx.fillRect(24, 6, 18, 16);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  ctx.strokeRect(-42, 6, 18, 16);
  ctx.strokeRect(24, 6, 18, 16);
  // A sleep sign above the door: "Zzz".
  ctx.fillStyle = '#5a4a3a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Zzz', 0, -48);
  ctx.restore();
}

export function drawMarketStall(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 34, 58, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Counter.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(-48, 8, 96, 26);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.strokeRect(-48, 8, 96, 26);
  // Striped awning.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e05a4e' : '#fff7e0';
    ctx.fillRect(-54 + i * 18, -22, 18, 18);
  }
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2;
  ctx.strokeRect(-54, -22, 108, 18);
  ctx.strokeStyle = PALETTE.wood;
  ctx.beginPath(); ctx.moveTo(-54, -4); ctx.lineTo(-54, 8); ctx.moveTo(54, -4); ctx.lineTo(54, 8); ctx.stroke();
  // Goods on the counter: a pumpking, berries, a basket of corn.
  ctx.fillStyle = '#e08a3c';
  ctx.beginPath(); ctx.arc(-30, 2, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5fd0';
  ctx.beginPath(); ctx.arc(0, 2, 4, 0, Math.PI * 2); ctx.arc(8, 4, 4, 0, Math.PI * 2); ctx.arc(-4, 5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.arc(30, 2, 7, 0, Math.PI * 2); ctx.fill();
  // Sign.
  ctx.fillStyle = '#5a4a3a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET', 0, -30);
  ctx.restore();
}

export function drawCoop(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 30, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98a4a';
  ctx.fillRect(-36, -6, 72, 36);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.strokeRect(-36, -6, 72, 36);
  ctx.fillStyle = '#a85a3a';
  ctx.beginPath();
  ctx.moveTo(-42, -6); ctx.lineTo(0, -32); ctx.lineTo(42, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(0, 14, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COOP', 0, -38);
  ctx.restore();
}

export function drawTree(ctx, x, y, season) {
  const autumn = season === 'Autumn';
  const winter = season === 'Winter';
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 4, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-4, -14, 8, 18);
  ctx.fillStyle = winter ? '#dfe8ee' : autumn ? '#e08a3c' : '#4da33a';
  ctx.beginPath(); ctx.arc(0, -26, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = winter ? '#eef3f6' : autumn ? '#f2a54a' : '#63b84a';
  ctx.beginPath(); ctx.arc(-10, -18, 11, 0, Math.PI * 2); ctx.arc(10, -18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPond(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  // A soft highlight so the water reads as a surface, not a flat disc.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.ellipse(x - 18, y - 12, w / 4, h / 5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8ec8e8';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const ph = time * 0.8 + i * 2.1;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(ph) * 8, y + (i - 1) * 12, 14 + Math.sin(ph) * 4, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Sunlight glints that twinkle on the water.
  for (let i = 0; i < 4; i++) {
    const tw = 0.35 + 0.4 * Math.abs(Math.sin(time * 1.7 + i * 1.9));
    ctx.fillStyle = `rgba(255,255,255,${tw})`;
    const gx = x - 40 + i * 26 + Math.sin(time * 0.6 + i * 2.4) * 4;
    const gy = y - 14 + (i % 2) * 22;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 5); ctx.lineTo(gx + 2, gy); ctx.lineTo(gx, gy + 5); ctx.lineTo(gx - 2, gy);
    ctx.closePath(); ctx.fill();
  }
  // Two lily pads where the fish hide.
  ctx.fillStyle = '#4da33a';
  for (const [lx, ly, lr] of [[-38, 12, 9], [34, -8, 7]]) {
    ctx.beginPath();
    ctx.arc(x + lx, y + ly, lr, 0.3, Math.PI * 2 - 0.3);
    ctx.lineTo(x + lx, y + ly);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSprinkler(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(-3, -14, 6, 16);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(0, -15, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,190,240,0.8)';
  ctx.lineWidth = 2;
  const a = time * 2;
  for (let i = 0; i < 3; i++) {
    const ang = a + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 8, -15 + Math.sin(ang) * 4);
    ctx.lineTo(Math.cos(ang) * 18, -10 + Math.sin(ang) * 10);
    ctx.stroke();
  }
  ctx.restore();
}

// The pasture fence: wooden rails around the sheep and cow yard, with a
// gap at the bottom where the farmer walks in.
export function drawPastureFence(ctx) {
  const { x, y, w, h } = PASTURE;
  ctx.save();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  // Top and sides, two rails each.
  for (const ry of [y + 6, y + 22]) {
    ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.stroke();
  // Bottom rail only on the left half: the right half is the gate.
  ctx.beginPath(); ctx.moveTo(x, y + h - 6); ctx.lineTo(x + w / 2, y + h - 6); ctx.stroke();
  // Fence posts.
  ctx.fillStyle = PALETTE.wood;
  for (const px of [x, x + w / 2, x + w]) {
    for (const py of [y, y + h]) {
      ctx.fillRect(px - 3, py - 6, 6, 14);
    }
  }
  ctx.fillStyle = '#5a4a3a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PASTURE', x + w / 2, y - 8);
  ctx.restore();
}

// The wooden farm sign by the path, so the farm has a name at a glance.
export function drawFarmSign(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-3, 0, 6, 26);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath(); ctx.roundRect(-52, -22, 104, 26, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNNYBROOK FARM', 0, -5);
  ctx.restore();
}

// The orders notice board beside the market stall, with today's count.
export function drawNoticeBoard(ctx, x, y, left) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-3, 0, 6, 30);
  ctx.fillRect(26, 0, 6, 30);
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath(); ctx.roundRect(-34, -30, 68, 36, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ORDERS', 0, -18);
  ctx.fillStyle = '#c65b3c';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${left} left`, 0, 0);
  ctx.restore();
}

// A butterfly drifting over the flower beds in warm seasons.
export function drawButterfly(ctx, b, time) {
  const flap = Math.sin(time * 14 + b.phase) * 0.6;
  const bx = b.x + Math.sin(time * 0.7 + b.phase) * 26;
  const by = b.y + Math.sin(time * 1.1 + b.phase * 2) * 12;
  ctx.save();
  ctx.translate(bx, by);
  ctx.fillStyle = b.hue;
  ctx.beginPath();
  ctx.ellipse(-4, -flap * 3, 5, 3.5, -0.5 - flap * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -flap * 3, 5, 3.5, 0.5 + flap * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-1, -3, 2, 6);
  ctx.restore();
}

// The preserving shed: a little hut with a shelf of amber jars out
// front, steam curling from its chimney while a batch cooks, and a
// sign that says what is inside. The shed is where harvest becomes
// preserves worth twice the raw crop.
export function drawPreserveShed(ctx, x, y, state, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 34, 52, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Walls and a moss-green roof.
  ctx.fillStyle = '#a8763f';
  ctx.fillRect(-42, -8, 84, 42);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.strokeRect(-42, -8, 84, 42);
  ctx.fillStyle = '#5a8f3a';
  ctx.beginPath();
  ctx.moveTo(-48, -8); ctx.lineTo(0, -36); ctx.lineTo(48, -8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a7a2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Chimney with steam while a batch cooks.
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(26, -32, 10, 18);
  if (state.preserving.length > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.45 + 0.25 * Math.sin(time * 3)})`;
    ctx.beginPath(); ctx.arc(31, -40 - Math.sin(time * 2) * 2, 5, 0, Math.PI * 2); ctx.arc(35, -48, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Door, and a shelf of amber jars out front.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-10, 8, 20, 26);
  ctx.fillStyle = '#c98a4a';
  ctx.fillRect(-40, 18, 34, 5);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#e8a83c';
    ctx.beginPath(); ctx.roundRect(-38 + i * 11, 6, 8, 12, 3); ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(-38 + i * 11, 4, 8, 3);
  }
  // Sign.
  ctx.fillStyle = '#5a4a3a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PRESERVES', 0, -42);
  ctx.restore();
}

// The scarecrow: a straw-hatted friend standing guard over the field,
// so the farm looks tended even before a single seed sprouts.
export function drawScarecrow(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 1.2) * 1.5;
  ctx.rotate(sway * 0.02);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 6, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Post and crossbar.
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(14, -16); ctx.stroke();
  // Shirt and sleeves.
  ctx.fillStyle = '#c65b3c';
  ctx.fillRect(-13, -26, 26, 16);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-13, -26, 6, 8);
  ctx.fillRect(7, -26, 6, 8);
  // Head: a stitched sack face under a straw hat.
  ctx.fillStyle = '#f2e2b8';
  ctx.beginPath(); ctx.arc(0, -32, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(-3, -33, 1.2, 0, Math.PI * 2); ctx.arc(3, -33, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(4, -28); ctx.stroke();
  ctx.fillStyle = '#e8c86a';
  ctx.beginPath(); ctx.ellipse(0, -37, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8b45a';
  ctx.beginPath(); ctx.arc(0, -39, 6, Math.PI, 0); ctx.fill();
  ctx.restore();
}
