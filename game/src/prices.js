// Sunnybrook Farm — the market price rules: what a crop is worth today.
// A crop sells dearer in its seasons, dearest in its peak season, and
// cheaper out of season; the town's wanted crop of the day pays half again.

import { CROPS, PRODUCE } from './config.js';
import { seasonOf } from './state.js';

// The town wants one crop a day. Seeded by the day so every load of the
// same day agrees, and it never repeats two days running.
export function wantedCropId(day) {
  const ids = Object.keys(CROPS);
  const first = ids[(day * 7919 + 11) % ids.length];
  const prev = ids[((day - 1) * 7919 + 11) % ids.length];
  if (first === prev) return ids[(day * 7919 + 12) % ids.length];
  return first;
}

export function seasonMultiplier(cropId, day) {
  const crop = CROPS[cropId];
  const season = seasonOf(day);
  if (crop.peak === season) return 1.5;
  if (crop.seasons.includes(season)) return 1.25;
  return 0.8;
}

// Today's coin price for one harvested crop, rounded to whole coins.
export function priceForCrop(cropId, day) {
  const crop = CROPS[cropId];
  let price = crop.sellPrice * seasonMultiplier(cropId, day);
  if (wantedCropId(day) === cropId) price *= 1.5;
  return Math.max(1, Math.round(price));
}

// Produce (eggs, wool, milk) sells at a flat price, never seasonal.
export function priceForProduce(produceId) {
  return PRODUCE[produceId].sellPrice;
}

// A short line explaining today's price, for the market rows.
export function priceNote(cropId, day) {
  const mult = seasonMultiplier(cropId, day);
  const wanted = wantedCropId(day) === cropId;
  if (wanted && mult >= 1.5) return 'Peak season + wanted today!';
  if (wanted) return 'Wanted today!';
  if (mult >= 1.5) return 'Peak season price';
  if (mult >= 1.25) return 'In season';
  return 'Out of season';
}
