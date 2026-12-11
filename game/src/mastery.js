// Sunnybrook Farm — farmer mastery: the farmer gets better at the job.
// Every farm job earns a little experience, and each level raises the
// farmer's max energy by ten, so a busy farmer can do more before the
// day ends. The level shows in the HUD next to the energy bar, and a
// level-up refills the energy the new level added.

import { LEVEL_XP } from './config.js';
import { say } from './state.js';

// Which level this much experience has earned. Level 1 is where every
// farmer starts; the thresholds climb so later levels take real work.
export function levelForXp(xp) {
  let level = 1;
  for (let i = 1; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) level = i + 1;
    else break;
  }
  return level;
}

// How far into the current level the farmer is, 0 to 1, for the HUD bar.
export function levelProgress(xp) {
  const level = levelForXp(xp);
  const floor = LEVEL_XP[level - 1];
  const ceiling = LEVEL_XP[level] ?? Infinity;
  if (ceiling === Infinity) return 1;
  return Math.min(1, Math.max(0, (xp - floor) / (ceiling - floor)));
}

// Max energy for a level: 100 on Day 1, ten more per level after that.
export function maxEnergyForLevel(level) {
  return 100 + (level - 1) * 10;
}

// Set the farmer's experience outright (screenshot staging) and keep
// the energy cap and the current energy consistent with the level.
export function setExperience(state, xp) {
  state.xp = xp;
  const level = levelForXp(xp);
  state.energyMax = maxEnergyForLevel(level);
  if (state.energy > state.energyMax) state.energy = state.energyMax;
}

// Award experience for a finished job. A level-up is announced with a
// toast and a little extra energy, so the player feels the farmer grow.
export function addXp(state, amount) {
  const before = levelForXp(state.xp || 0);
  state.xp = (state.xp || 0) + amount;
  const after = levelForXp(state.xp);
  if (after > before) {
    state.energyMax = maxEnergyForLevel(after);
    state.energy = Math.min(state.energyMax, (state.energy || 0) + 10);
    say(state, `Level ${after}! Max energy is now ${state.energyMax}.`);
  }
}

// Experience each job is worth. Harvesting and fishing pay the most,
// because they are the jobs the farm is for.
export const XP = {
  till: 2,
  plant: 2,
  water: 1,
  harvest: 3,
  fish: 5,
  order: 10,
  preserve: 4,
};
