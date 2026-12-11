// Sunnybrook Farm — the market: buy seeds, sell the harvest at today's
// seasonal price, sell eggs, wool and milk, and buy the upgrades that
// open new land, new tools and new animals. Three tabs keep the stall
// readable: Seeds, Sell, Upgrades.

import { CROPS, CROP_ORDER, PRODUCE, FISH, UPGRADES, MAX_HENS, MAX_SHEEP, MAX_COWS } from './config.js';
import { say } from './state.js';
import { priceForCrop, priceForProduce, priceNote, wantedCropId } from './prices.js';
import { priceForFish } from './fishing.js';
import { priceForJar, sellJars } from './processing.js';
import { addSheep, addCow } from './livestock.js';

export const SHOP_TABS = ['seeds', 'sell', 'upgrades'];
export const SHOP_TAB_LABELS = { seeds: 'Seeds', sell: 'Sell', upgrades: 'Upgrades' };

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

export function sellCrop(state, cropId) {
  const n = state.harvest[cropId] || 0;
  if (n <= 0) { say(state, `No ${CROPS[cropId].name} to sell yet.`); return 0; }
  const unit = priceForCrop(cropId, state.day);
  const gain = n * unit;
  state.harvest[cropId] = 0;
  state.coins += gain;
  state.stats.sold += n;
  state.stats.earned += gain;
  return gain;
}

export function sellProduce(state, produceId) {
  const held = produceId === 'egg' ? state.eggs : produceId === 'wool' ? state.wool : state.milk;
  if (held <= 0) { say(state, `No ${PRODUCE[produceId].name} to sell yet.`); return 0; }
  const gain = held * priceForProduce(produceId);
  if (produceId === 'egg') state.eggs = 0;
  else if (produceId === 'wool') state.wool = 0;
  else state.milk = 0;
  state.coins += gain;
  state.stats.earned += gain;
  return gain;
}

// Fish sell at the pond price — doubled when the travelling merchant
// is in town for the day.
export function sellFish(state, fishId) {
  const held = state.fish[fishId] || 0;
  if (held <= 0) { say(state, `No ${FISH[fishId].name} to sell yet.`); return 0; }
  const gain = held * priceForFish(fishId, state.merchant);
  state.fish[fishId] = 0;
  state.coins += gain;
  state.stats.earned += gain;
  return gain;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES[upgradeId];
  if (upgradeId === 'northfield' && state.northUnlocked) { say(state, 'The north field is already yours.'); return false; }
  if (upgradeId === 'fishingrod' && state.hasRod) { say(state, 'You already own a fishing rod.'); return false; }
  if (upgradeId === 'hen' && state.hens >= MAX_HENS) { say(state, 'The coop is full — four hens is plenty.'); return false; }
  if (upgradeId === 'sheep' && state.sheep.length >= MAX_SHEEP) { say(state, 'The pasture is full — four sheep is plenty.'); return false; }
  if (upgradeId === 'cow' && state.cows.length >= MAX_COWS) { say(state, 'Two cows is plenty for this pasture.'); return false; }
  if (state.coins < up.price) {
    say(state, `Not enough coins — ${up.name} costs ${up.price}c.`);
    return false;
  }
  state.coins -= up.price;
  if (upgradeId === 'northfield') state.northUnlocked = true;
  if (upgradeId === 'fishingrod') state.hasRod = true;
  if (upgradeId === 'sprinkler') state.sprinklers += 1;
  if (upgradeId === 'hen') {
    state.hens += 1;
    state.henSpots.push({ x: 1060 + state.hens * 20, y: 330, dx: 0, dy: 0, phase: 0 });
  }
  if (upgradeId === 'sheep') addSheep(state);
  if (upgradeId === 'cow') addCow(state);
  return true;
}

// The fish rows of the Sell tab: each species, its price today, and
// how many the farmer is holding.
function sellFishRows(state) {
  return Object.keys(FISH).map((fid) => {
    const held = state.fish[fid] || 0;
    const unit = priceForFish(fid, state.merchant);
    return {
      kind: 'fish', id: fid, label: `Sell ${FISH[fid].name}`,
      detail: `${unit}c each${state.merchant ? ' · merchant doubles it today!' : ''} · you hold ${held}`,
      owned: held,
    };
  });
}

// Rows for the market panel's active tab.
export function shopRows(state) {
  const tab = state.shopTab || 'seeds';
  const rows = [];
  if (tab === 'seeds') {
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      rows.push({
        kind: 'seed', id, label: `${crop.name} seeds`,
        detail: `${crop.seedPrice}c each · sells for ${priceForCrop(id, state.day)}c today · ${crop.blurb}`,
        owned: state.seeds[id] || 0,
      });
    }
  } else if (tab === 'sell') {
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      rows.push({
        kind: 'sell', id, label: `Sell ${crop.name}`,
        detail: `${priceForCrop(id, state.day)}c each today · ${priceNote(id, state.day)} · you hold ${state.harvest[id] || 0}`,
        owned: state.harvest[id] || 0,
      });
    }
    for (const pid of ['egg', 'wool', 'milk']) {
      const held = pid === 'egg' ? state.eggs : pid === 'wool' ? state.wool : state.milk;
      rows.push({
        kind: 'produce', id: pid, label: `Sell ${PRODUCE[pid].name}`,
        detail: `${priceForProduce(pid)}c each · you hold ${held}`,
        owned: held,
      });
    }
    rows.push(...sellFishRows(state));
    // Preserves: only the crops the farmer actually holds jars of, so
    // the Sell tab stays short enough to read at a glance.
    for (const id of CROP_ORDER) {
      const held = state.jars[id] || 0;
      if (held <= 0) continue;
      rows.push({
        kind: 'jar', id, label: `Sell ${CROPS[id].name} preserves`,
        detail: `${priceForJar(id)}c each · slow-made in the shed, worth twice the raw crop · you hold ${held}`,
        owned: held,
      });
    }
  } else {
    for (const id of Object.keys(UPGRADES)) {
      const up = UPGRADES[id];
      const owned = id === 'northfield'
        ? (state.northUnlocked ? 'owned' : '')
        : id === 'fishingrod'
        ? (state.hasRod ? 'owned' : '')
        : id === 'sprinkler' ? `${state.sprinklers} in pack`
        : id === 'hen' ? `${state.hens} hens`
        : id === 'sheep' ? `${state.sheep.length} sheep`
        : `${state.cows.length} cows`;
      rows.push({ kind: 'upgrade', id, label: up.name, detail: `${up.price}c · ${up.blurb}`, owned });
    }
  }
  return rows;
}

// The town's wanted crop, shown on the stall sign and the market header.
export function wantedLine(day) {
  const crop = CROPS[wantedCropId(day)];
  return `Wanted today: ${crop.name} pays half again!`;
}
