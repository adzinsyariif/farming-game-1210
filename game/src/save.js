// Sunnybrook Farm — saving and loading: the farm writes itself to the
// browser's local storage every night, and picks up where it left off
// when the page opens again. Screenshot presets and a fresh start skip
// the save on purpose, so a staged farm always looks the same, and a
// save that fails to read is simply ignored — the farm starts over on
// Day 1 rather than crashing.

const SAVE_KEY = 'sunnybrook-farm-v4';

const FIELDS = [
  'day', 'coins', 'energy', 'energyMax', 'xp', 'tool', 'seedPick', 'seeds', 'harvest',
  'eggs', 'wool', 'milk', 'jars', 'preserving', 'soil', 'north', 'northUnlocked', 'sprinklers',
  'hens', 'henSpots', 'eggsOnGround', 'sheep', 'cows', 'orders', 'stats',
  'hasRod', 'fish', 'goalMilestones', 'goalComplete',
  'tutorialStep', 'tutorialDone', 'player', 'weather', 'merchant',
];

export function saveGame(state) {
  try {
    const data = {};
    for (const key of FIELDS) data[key] = state[key];
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data.day !== 'number' || !Array.isArray(data.soil)) return null;
    return data;
  } catch (err) {
    return null;
  }
}

// True when a readable save is waiting — the boot check.
export function hasSave() {
  return loadGame() !== null;
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* no storage */ }
}

// Pour a save back into a fresh state, then tidy the bits that belong
// to the moment: panels closed, the line reeled in, help hidden. A save
// from an older farm version simply lacks the new fields, so they keep
// their fresh defaults instead of breaking the load.
export function applySave(state, data) {
  for (const key of FIELDS) {
    if (data[key] !== undefined) state[key] = data[key];
  }
  if (state.energyMax === undefined) state.energyMax = 100;
  if (state.xp === undefined) state.xp = 0;
  if (state.jars === undefined) state.jars = {};
  if (state.preserving === undefined) state.preserving = [];
  state.shopOpen = false;
  state.ordersOpen = false;
  state.calendarOpen = false;
  state.endingOpen = false;
  state.helpOpen = false;
  state.fishing = { active: false, phase: 'idle', timer: 0, biteAt: 0, bobX: 0, bobY: 0, casts: 0, frozen: false };
}
