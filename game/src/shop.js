// Sunnybrook Farm — the market: buy seeds, sell the harvest and the eggs,
// and buy the upgrades that open new land and new tools.

import { CROPS, CROP_ORDER, EGG_SELL, UPGRADES } from './config.js';
import { say } from './state.js';

export function buySeed(state, cropId, count) {
  const crop = CROPS[cropId];
  const cost = crop.seedPrice * count;
  if (state.coins < cost) {
    say(state, `Not enough coins — ${crop.name} seeds cost ${cost}c.`);
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + count;
  state.stats.spent = (state.stats.spent || 0) + cost;
  return true;
}

export function sellAll(state, cropId) {
  const n = state.harvest[cropId] || 0;
  if (n <= 0) { say(state, `No ${CROPS[cropId].name} to sell yet.`); return 0; }
  const gain = n * CROPS[cropId].sellPrice;
  state.harvest[cropId] = 0;
  state.coins += gain;
  state.stats.sold += n;
  state.stats.earned += gain;
  return gain;
}

export function sellEggs(state) {
  if (state.eggs <= 0) { say(state, 'No eggs to sell yet.'); return 0; }
  const gain = state.eggs * EGG_SELL;
  state.eggs = 0;
  state.coins += gain;
  state.stats.sold += 0;
  state.stats.earned += gain;
  return gain;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES[upgradeId];
  if (upgradeId === 'northfield' && state.northUnlocked) { say(state, 'The north field is already yours.'); return false; }
  if (upgradeId === 'hen' && state.hens >= 4) { say(state, 'The coop is full — four hens is plenty.'); return false; }
  if (state.coins < up.price) {
    say(state, `Not enough coins — ${up.name} costs ${up.price}c.`);
    return false;
  }
  state.coins -= up.price;
  if (upgradeId === 'northfield') state.northUnlocked = true;
  if (upgradeId === 'sprinkler') state.sprinklers += 1;
  if (upgradeId === 'hen') {
    state.hens += 1;
    state.henSpots.push({ x: 1060 + state.hens * 20, y: 330, dx: 0, dy: 0, phase: 0 });
  }
  return true;
}

export function shopRows(state) {
  const rows = [];
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    rows.push({
      kind: 'seed', id, label: `${crop.name} seeds`,
      detail: `${crop.seedPrice}c each · sells for ${crop.sellPrice}c · ${crop.blurb}`,
      owned: state.seeds[id] || 0,
    });
  }
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    rows.push({
      kind: 'sell', id, label: `Sell ${crop.name}`,
      detail: `${crop.sellPrice}c each · you hold ${state.harvest[id] || 0}`,
      owned: state.harvest[id] || 0,
    });
  }
  rows.push({
    kind: 'eggs', id: 'eggs', label: 'Sell eggs',
    detail: `${EGG_SELL}c each · you hold ${state.eggs}`,
    owned: state.eggs,
  });
  for (const id of Object.keys(UPGRADES)) {
    const up = UPGRADES[id];
    const owned = id === 'northfield'
      ? (state.northUnlocked ? 'owned' : '')
      : id === 'sprinkler' ? `${state.sprinklers} in pack` : `${state.hens} hens`;
    rows.push({ kind: 'upgrade', id, label: up.name, detail: `${up.price}c · ${up.blurb}`, owned });
  }
  return rows;
}
