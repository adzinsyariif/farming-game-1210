// Sunnybrook Farm — the weather: what the sky does each day, and what
// that means for the soil. Rain waters every tilled tile overnight, so a
// rainy morning starts with the watering already done; a storm holds the
// crops back a night. The forecast is seeded by the day, so every load
// of the same day agrees about the sky — and the calendar can show the
// next three mornings ahead.

import { makeRng } from './state.js';

export const WEATHER = {
  sunny: { id: 'sunny', label: 'Sunny', rain: false, storm: false },
  rain: { id: 'rain', label: 'Rain', rain: true, storm: false },
  storm: { id: 'storm', label: 'Storm', rain: true, storm: true },
};

export function weatherForDay(day) {
  const rng = makeRng(day * 104729 + 7);
  const roll = rng();
  if (roll < 0.62) return 'sunny';
  if (roll < 0.86) return 'rain';
  return 'storm';
}

export function weatherLabel(day) {
  return WEATHER[weatherForDay(day)].label;
}

// The next three mornings, for the calendar's forecast line.
export function forecast(day) {
  return [1, 2, 3].map((n) => ({ day: day + n, weather: weatherForDay(day + n) }));
}

// The travelling merchant rolls into town about one morning in four.
// On his days, fish sell for double at the market.
export const MERCHANT_CHANCE = 0.25;

export function merchantForDay(day) {
  const rng = makeRng(day * 7919 + 101);
  return rng() < MERCHANT_CHANCE;
}
