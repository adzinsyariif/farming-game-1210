// Sunnybrook Farm — fishing at the pond: cast from the bank, wait for
// the bite, and reel in while the bobber dips. Three fish live in the
// pond, and the rarest one is worth a whole morning of harvest. The
// travelling merchant pays double for fish on the days he is in town,
// so a good catch on a merchant morning is the best money on the farm.

import { FISH, COST } from './config.js';
import { makeRng, say, floatCoins } from './state.js';
import { spendEnergy } from './farm.js';
import { addXp, XP } from './mastery.js';

export const POND = { x: 1100, y: 590, rx: 75, ry: 33 };

export function nearPond(state) {
  const p = state.player;
  return Math.hypot(p.x - POND.x, p.y - POND.y) < 210;
}

// How many fish the farmer is carrying, across all three species.
export function totalFish(state) {
  return (state.fish.perch || 0) + (state.fish.carp || 0) + (state.fish.koi || 0);
}

export function priceForFish(fishId, merchant) {
  const base = FISH[fishId].price;
  return merchant ? base * 2 : base;
}

// Cast the line: the bobber lands somewhere on the pond and the wait
// begins. A cast costs a little energy, like any other farm job.
export function castFishing(state) {
  if (!state.hasRod) {
    say(state, 'You need a fishing rod — buy one at the market.');
    return false;
  }
  if (state.fishing.active) return false;
  if (!nearPond(state)) {
    say(state, 'Too far from the pond — walk to the bank.');
    return false;
  }
  if (!spendEnergy(state, COST.fish)) return false;
  const rng = makeRng(state.day * 104729 + state.fishing.casts * 17 + 3);
  state.fishing.casts += 1;
  state.fishing.active = true;
  state.fishing.phase = 'waiting';
  state.fishing.frozen = false;
  state.fishing.timer = 0;
  state.fishing.biteAt = 1.6 + rng() * 2.2;
  state.fishing.bobX = POND.x + (rng() - 0.5) * 90;
  state.fishing.bobY = POND.y + (rng() - 0.5) * 36;
  state.player.swing = 1;
  state.player.swingTool = 'rod';
  say(state, 'Cast! Wait for the bobber to dip…');
  return true;
}

// The bite clock: waiting turns into a short bite window, and a missed
// window means the fish got away. A frozen cast (screenshot staging)
// never advances: the bobber holds its bite for the camera.
export function tickFishing(state, dt) {
  const f = state.fishing;
  if (!f.active || f.frozen) return;
  f.timer += dt;
  if (f.phase === 'waiting' && f.timer >= f.biteAt) {
    f.phase = 'bite';
    f.timer = 0;
    say(state, 'A bite! Press F now!');
  } else if (f.phase === 'bite' && f.timer > 1.4) {
    f.active = false;
    f.phase = 'idle';
    say(state, 'The fish got away…');
  }
}

// Reel in: a bite means a catch, a wait means an early reel-in, and
// nothing happening means a fresh cast. The catch is rolled from the day
// and the cast count, so the same morning always holds the same fish.
export function reelFishing(state) {
  const f = state.fishing;
  if (!f.active) return castFishing(state);
  if (f.phase === 'waiting') {
    f.active = false;
    f.phase = 'idle';
    say(state, 'Reeled in — nothing yet.');
    return false;
  }
  const rng = makeRng(state.day * 7919 + f.casts * 131 + 11);
  const roll = rng();
  const id = roll < 0.7 ? 'perch' : roll < 0.95 ? 'carp' : 'koi';
  const fish = FISH[id];
  state.fish[id] = (state.fish[id] || 0) + 1;
  state.stats.fished = (state.stats.fished || 0) + 1;
  addXp(state, XP.fish);
  f.active = false;
  f.phase = 'idle';
  floatCoins(state, f.bobX, f.bobY - 30, `+${fish.price}c ${fish.name}!`);
  say(state, `Caught a ${fish.name} — worth ${fish.price}c at the market.`);
  return true;
}
